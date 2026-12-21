import { randomBytes } from "crypto";
import { getPrisma } from "./prisma";
import { decryptSecret, encryptSecret, isEncryptionKeyConfigured } from "./crypto";

/**
 * Google OAuth 2.0 configuration, token exchange and connection storage for Search Console.
 *
 * Server-side only. Client secrets come from environment variables and are never stored in the
 * database or sent to the browser; refresh tokens are encrypted with AES-256-GCM before they
 * are written to SiteSetting.
 */

export const GSC_SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";
export const GSC_STATE_COOKIE = "dt_gsc_oauth_state";
export const GSC_STATE_TTL_MS = 10 * 60 * 1000;
export const GSC_AUTH_ENDPOINT = "https://accounts.google.com/o/oauth2/v2/auth";
export const GSC_TOKEN_ENDPOINT = "https://oauth2.googleapis.com/token";

export const SETTING_KEYS = {
  siteUrl: "GSC_SITE_URL",
  refreshToken: "GSC_OAUTH_REFRESH_TOKEN_ENCRYPTED",
  connected: "GSC_OAUTH_CONNECTED",
  accountEmail: "GSC_OAUTH_ACCOUNT_EMAIL",
  connectedAt: "GSC_OAUTH_CONNECTED_AT",
} as const;

/** The verified URL-prefix property. Domain properties (sc-domain:) are deliberately rejected. */
export const DEFAULT_PROPERTY_URL = "https://www.dailytools.art/";

/** Errors safe to surface to an administrator — never contain tokens, codes or secrets. */
export class GscOAuthError extends Error {
  code: string;
  constructor(code: string, message: string) { super(message); this.name = "GscOAuthError"; this.code = code; }
}

export interface OAuthConfig { clientId: string; clientSecret: string; redirectUri: string }

/** Reads and validates the OAuth client configuration. Throws a safe error when incomplete. */
export function getOAuthConfig(): OAuthConfig {
  const clientId = (process.env.GSC_OAUTH_CLIENT_ID ?? "").trim();
  const clientSecret = (process.env.GSC_OAUTH_CLIENT_SECRET ?? "").trim();
  const redirectUri = (process.env.GSC_OAUTH_REDIRECT_URI ?? "").trim();
  if (!clientId) throw new GscOAuthError("missing_client_id", "GSC_OAUTH_CLIENT_ID is not configured.");
  if (!clientSecret) throw new GscOAuthError("missing_client_secret", "GSC_OAUTH_CLIENT_SECRET is not configured.");
  if (!redirectUri) throw new GscOAuthError("missing_redirect_uri", "GSC_OAUTH_REDIRECT_URI is not configured.");
  if (!isValidRedirectUri(redirectUri)) {
    throw new GscOAuthError("invalid_redirect_uri", "GSC_OAUTH_REDIRECT_URI must be an absolute URL, and must use HTTPS in production.");
  }
  return { clientId, clientSecret, redirectUri };
}

export function isOAuthConfigured(): boolean {
  try { getOAuthConfig(); return true; } catch { return false; }
}

/** Exact-redirect validation: absolute http(s), no credentials, HTTPS required in production. */
export function isValidRedirectUri(value: string): boolean {
  let url: URL;
  try { url = new URL(value); } catch { return false; }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (url.username || url.password) return false;
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:") return false;
  return url.pathname === "/api/admin/gsc/callback";
}

/** Cryptographically secure state value plus its expiry, stored in the short-lived cookie. */
export function createState(): { state: string; cookieValue: string; expiresAt: number } {
  const state = randomBytes(32).toString("base64url");
  const expiresAt = Date.now() + GSC_STATE_TTL_MS;
  return { state, cookieValue: `${state}.${expiresAt}`, expiresAt };
}

export function parseStateCookie(value: string | undefined): { state: string; expiresAt: number } | null {
  if (!value) return null;
  const idx = value.lastIndexOf(".");
  if (idx <= 0) return null;
  const state = value.slice(0, idx);
  const expiresAt = Number(value.slice(idx + 1));
  if (!state || !Number.isFinite(expiresAt)) return null;
  return { state, expiresAt };
}

export function buildAuthorizationUrl(state: string): string {
  const { clientId, redirectUri } = getOAuthConfig();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: GSC_SCOPE,
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `${GSC_AUTH_ENDPOINT}?${params.toString()}`;
}

interface TokenResponse { access_token?: string; refresh_token?: string; expires_in?: number; id_token?: string; error?: string; error_description?: string }

/** Exchanges an authorization code for tokens. Never logs or returns the client secret. */
export async function exchangeCodeForTokens(code: string): Promise<{ accessToken: string; refreshToken: string; expiresIn: number; idToken?: string }> {
  const { clientId, clientSecret, redirectUri } = getOAuthConfig();
  let res: Response;
  try {
    res = await fetch(GSC_TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
      cache: "no-store",
    });
  } catch {
    throw new GscOAuthError("network_error", "Could not reach Google to exchange the authorization code.");
  }
  const data = (await res.json().catch(() => ({}))) as TokenResponse;
  if (!res.ok || data.error) {
    throw new GscOAuthError("invalid_code", data.error === "invalid_grant"
      ? "That authorization code is invalid or has already been used. Please connect again."
      : "Google rejected the authorization code.");
  }
  if (!data.access_token) throw new GscOAuthError("invalid_token_response", "Google did not return an access token.");
  if (!data.refresh_token) {
    throw new GscOAuthError("no_refresh_token", "Google did not return a refresh token. Remove this app from your Google account permissions and connect again.");
  }
  return { accessToken: data.access_token, refreshToken: data.refresh_token, expiresIn: data.expires_in ?? 3600, idToken: data.id_token };
}

export interface RefreshResult { accessToken: string; expiresIn: number }

/** Uses the stored refresh token to obtain a fresh access token. */
export async function refreshAccessToken(refreshToken: string): Promise<RefreshResult> {
  const { clientId, clientSecret } = getOAuthConfig();
  let res: Response;
  try {
    res = await fetch(GSC_TOKEN_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ refresh_token: refreshToken, client_id: clientId, client_secret: clientSecret, grant_type: "refresh_token" }),
      cache: "no-store",
    });
  } catch {
    throw new GscOAuthError("network_error", "Could not reach Google to refresh the access token.");
  }
  const data = (await res.json().catch(() => ({}))) as TokenResponse;
  if (res.ok && data.access_token) return { accessToken: data.access_token, expiresIn: data.expires_in ?? 3600 };
  if (data.error === "invalid_grant") {
    throw new GscOAuthError("revoked", "Google authorization has expired or been revoked. Reconnect Search Console in admin settings.");
  }
  if (res.status === 400 || res.status === 401) {
    throw new GscOAuthError("refresh_failed", "Google rejected the stored authorization. Reconnect Search Console in admin settings.");
  }
  if (res.status === 429) throw new GscOAuthError("rate_limited", "Google is rate limiting token requests. Try again in a few minutes.");
  throw new GscOAuthError("refresh_failed", "Could not refresh the Google access token.");
}

/** Lists the Search Console properties the authorized account can read. */
export async function listAccessibleSites(accessToken: string): Promise<string[]> {
  let res: Response;
  try {
    res = await fetch("https://searchconsole.googleapis.com/webmasters/v3/sites", { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" });
  } catch {
    throw new GscOAuthError("network_error", "Could not reach the Search Console API.");
  }
  if (res.status === 401 || res.status === 403) {
    throw new GscOAuthError("permission_denied", "The connected Google account cannot read Search Console data.");
  }
  if (!res.ok) throw new GscOAuthError("api_error", `Search Console API returned HTTP ${res.status}.`);
  const data = (await res.json().catch(() => ({}))) as { siteEntry?: { siteUrl: string; permissionLevel: string }[] };
  return (data.siteEntry ?? []).map(s => s.siteUrl);
}

/* ---------------- connection storage (SiteSetting) ---------------- */

async function readSetting(key: string): Promise<string> {
  const prisma = getPrisma();
  if (!prisma) return "";
  try { return (await prisma.siteSetting.findUnique({ where: { key } }))?.value ?? ""; } catch { return ""; }
}

async function writeSettings(entries: Record<string, string>): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) throw new GscOAuthError("no_database", "Database is not configured, so the connection cannot be stored.");
  for (const [key, value] of Object.entries(entries)) {
    await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  }
}

async function deleteSettings(keys: string[]): Promise<void> {
  const prisma = getPrisma();
  if (!prisma) return;
  await prisma.siteSetting.deleteMany({ where: { key: { in: keys } } }).catch(() => {});
}

export interface GscConnection {
  connected: boolean;
  accountEmail: string;
  siteUrl: string;
  connectedAt: string;
  oauthConfigured: boolean;
  encryptionConfigured: boolean;
  databaseConfigured: boolean;
}

/** Property URL actually used for queries: the configured value, else the verified property. */
export async function getPropertyUrl(): Promise<string> {
  const configured = (await readSetting(SETTING_KEYS.siteUrl)).trim() || (process.env.GSC_SITE_URL ?? "").trim();
  const value = configured || DEFAULT_PROPERTY_URL;
  return value.endsWith("/") ? value : `${value}/`;
}

export async function getConnection(): Promise<GscConnection> {
  const [connected, email, at, siteUrl] = await Promise.all([
    readSetting(SETTING_KEYS.connected), readSetting(SETTING_KEYS.accountEmail),
    readSetting(SETTING_KEYS.connectedAt), getPropertyUrl(),
  ]);
  return {
    connected: connected === "true",
    accountEmail: email,
    siteUrl,
    connectedAt: at,
    oauthConfigured: isOAuthConfigured(),
    encryptionConfigured: isEncryptionKeyConfigured(),
    databaseConfigured: Boolean(getPrisma()),
  };
}

/** Encrypts and stores the refresh token plus connection metadata. */
export async function saveConnection(refreshToken: string, accountEmail: string): Promise<void> {
  if (!refreshToken) throw new GscOAuthError("no_refresh_token", "Google did not return a refresh token.");
  const encrypted = encryptSecret(refreshToken);
  await writeSettings({
    [SETTING_KEYS.refreshToken]: encrypted,
    [SETTING_KEYS.connected]: "true",
    [SETTING_KEYS.accountEmail]: accountEmail,
    [SETTING_KEYS.connectedAt]: new Date().toISOString(),
  });
  await removeLegacyServiceAccountKeys();
}

/** Returns the decrypted refresh token, or null when not connected or undecryptable. */
export async function getStoredRefreshToken(): Promise<string | null> {
  const [connected, encrypted] = await Promise.all([readSetting(SETTING_KEYS.connected), readSetting(SETTING_KEYS.refreshToken)]);
  if (connected !== "true" || !encrypted) return null;
  try { return decryptSecret(encrypted); } catch { return null; }
}

/** Removes the token and metadata; unrelated settings are untouched. */
export async function clearConnection(): Promise<void> {
  await deleteSettings([SETTING_KEYS.refreshToken, SETTING_KEYS.connected, SETTING_KEYS.accountEmail, SETTING_KEYS.connectedAt]);
}

/**
 * Deletes the obsolete service-account credentials (they contain a private key) once OAuth is
 * in use. Only these two keys are removed.
 */
export async function removeLegacyServiceAccountKeys(): Promise<void> {
  await deleteSettings(["GSC_CLIENT_EMAIL", "GSC_PRIVATE_KEY"]);
}

/** Marks the connection as unusable after Google revokes it, so the UI can ask for a reconnect. */
export async function markDisconnected(): Promise<void> {
  await deleteSettings([SETTING_KEYS.refreshToken]);
  await writeSettings({ [SETTING_KEYS.connected]: "false" }).catch(() => {});
}
