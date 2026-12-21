import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { logActivity, requireAdmin } from "@/lib/admin-guard";
import { safeEqual } from "@/lib/crypto";
import { clearAccessTokenCache } from "@/lib/gsc";
import {
  GSC_STATE_COOKIE, GscOAuthError, exchangeCodeForTokens, getPropertyUrl, listAccessibleSites,
  parseStateCookie, saveConnection,
} from "@/lib/gsc-oauth";

export const dynamic = "force-dynamic";

const SETTINGS_PATH = "/admin/settings";

/** Reads the email claim from an identity token, when Google returns one. Display only. */
function emailFromIdToken(idToken: string | undefined): string {
  if (!idToken) return "";
  try {
    const payload = idToken.split(".")[1];
    if (!payload) return "";
    const claims = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { email?: unknown };
    return typeof claims.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(claims.email) ? claims.email : "";
  } catch { return ""; }
}

function finish(req: Request, status: string, reason?: string): NextResponse {
  const url = new URL(SETTINGS_PATH, new URL(req.url).origin);
  url.searchParams.set("gsc", status);
  if (reason) url.searchParams.set("reason", reason);
  const res = NextResponse.redirect(url);
  // The state cookie is single-use and always cleared, whatever the outcome.
  res.cookies.set(GSC_STATE_COOKIE, "", { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/api/admin/gsc", maxAge: 0 });
  return res;
}

/**
 * Google OAuth 2.0 callback.
 * Validates the state against the short-lived cookie with a constant-time comparison, exchanges
 * the code, verifies the configured property is actually readable, then stores the refresh
 * token encrypted. Codes, tokens and secrets are never logged or returned to the browser.
 */
export async function GET(req: Request) {
  const auth = requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const url = new URL(req.url);
  const oauthError = url.searchParams.get("error");
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");

  if (oauthError) {
    // Includes access_denied when the administrator cancels the consent screen.
    return finish(req, "error", oauthError === "access_denied" ? "cancelled" : "denied");
  }

  const stored = parseStateCookie(cookies().get(GSC_STATE_COOKIE)?.value);
  if (!stored) return finish(req, "error", "missing_state");
  if (Date.now() > stored.expiresAt) return finish(req, "error", "expired_state");
  if (!state || !safeEqual(state, stored.state)) return finish(req, "error", "invalid_state");
  if (!code) return finish(req, "error", "missing_code");

  try {
    const tokens = await exchangeCodeForTokens(code);

    // Only report success when the account can actually read the configured property.
    const siteUrl = await getPropertyUrl();
    const accessible = await listAccessibleSites(tokens.accessToken);
    if (!accessible.includes(siteUrl)) {
      return finish(req, "error", "property_not_accessible");
    }

    await saveConnection(tokens.refreshToken, emailFromIdToken(tokens.idToken));
    clearAccessTokenCache();
    await logActivity("gsc.connect", `Connected Google Search Console for ${siteUrl}`, auth.email);
    return finish(req, "connected");
  } catch (e) {
    const reason = e instanceof GscOAuthError ? e.code : "exchange_failed";
    return finish(req, "error", reason);
  }
}
