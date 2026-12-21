import {
  GscOAuthError, getPropertyUrl, getStoredRefreshToken, markDisconnected, refreshAccessToken,
} from "./gsc-oauth";

/**
 * Google Search Console reporting using OAuth 2.0 (read-only).
 *
 * The administrator connects their own Google account from the admin dashboard; the refresh
 * token is stored encrypted in SiteSetting and exchanged for short-lived access tokens here.
 * Nothing is fabricated: when no connection exists the function returns null and callers must
 * show setup instructions instead of invented numbers.
 */
export interface GscRow { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }

const SEARCH_ANALYTICS_ENDPOINT = "https://searchconsole.googleapis.com/webmasters/v3/sites";

/** Short-lived access token cache (per server instance). */
let cachedToken: { token: string; expiresAt: number } | null = null;

export function clearAccessTokenCache(): void { cachedToken = null; }

async function getAccessToken(): Promise<string | null> {
  const refreshToken = await getStoredRefreshToken();
  if (!refreshToken) return null;
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) return cachedToken.token;
  const { accessToken, expiresIn } = await refreshAccessToken(refreshToken);
  cachedToken = { token: accessToken, expiresAt: Date.now() + expiresIn * 1000 };
  return accessToken;
}

/** True when a Google account is connected and a refresh token is available. */
export async function isGscConfigured(): Promise<boolean> {
  return Boolean(await getStoredRefreshToken());
}

function assertUsableProperty(siteUrl: string): void {
  if (siteUrl.startsWith("sc-domain:")) {
    throw new GscOAuthError("invalid_property", "This integration uses the verified URL-prefix property (https://www.dailytools.art/), not a Domain property. Update GSC_SITE_URL.");
  }
  if (!/^https?:\/\//i.test(siteUrl)) {
    throw new GscOAuthError("invalid_property", "GSC_SITE_URL must be a full URL-prefix property such as https://www.dailytools.art/.");
  }
}

export async function getSearchAnalytics(opts: { startDate: string; endDate: string; dimensions: string[]; rowLimit?: number }): Promise<GscRow[] | null> {
  const siteUrl = await getPropertyUrl();
  assertUsableProperty(siteUrl);

  let token: string | null;
  try {
    token = await getAccessToken();
  } catch (e) {
    if (e instanceof GscOAuthError && (e.code === "revoked" || e.code === "refresh_failed")) {
      cachedToken = null;
      await markDisconnected();
    }
    throw e;
  }
  if (!token) return null;

  const res = await fetch(`${SEARCH_ANALYTICS_ENDPOINT}/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ startDate: opts.startDate, endDate: opts.endDate, dimensions: opts.dimensions, rowLimit: opts.rowLimit ?? 25 }),
    cache: "no-store",
  });

  if (res.status === 401) {
    cachedToken = null;
    throw new GscOAuthError("unauthorized", "Google rejected the access token. Try again; if it keeps failing, reconnect Search Console.");
  }
  if (res.status === 403) {
    throw new GscOAuthError("permission_denied", `The connected Google account does not have access to ${siteUrl} in Search Console.`);
  }
  if (res.status === 404) {
    throw new GscOAuthError("property_not_found", `Search Console has no property matching ${siteUrl}. Check GSC_SITE_URL.`);
  }
  if (res.status === 429) {
    throw new GscOAuthError("rate_limited", "Google is rate limiting Search Console requests. Try again in a few minutes.");
  }
  if (!res.ok) {
    throw new GscOAuthError("api_error", `Search Console query failed (HTTP ${res.status}).`);
  }

  const data = (await res.json().catch(() => ({}))) as { rows?: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[] };
  return (data.rows ?? []).map(r => ({ keys: r.keys, clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
}

export { GscOAuthError } from "./gsc-oauth";
