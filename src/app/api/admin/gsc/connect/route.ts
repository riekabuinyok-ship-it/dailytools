import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { GSC_STATE_COOKIE, GSC_STATE_TTL_MS, buildAuthorizationUrl, createState } from "@/lib/gsc-oauth";

export const dynamic = "force-dynamic";

/** Fixed destination — never taken from user input. */
const SETTINGS_PATH = "/admin/settings";

function backToSettings(req: Request, status: string, reason?: string): NextResponse {
  const url = new URL(SETTINGS_PATH, new URL(req.url).origin);
  url.searchParams.set("gsc", status);
  if (reason) url.searchParams.set("reason", reason);
  return NextResponse.redirect(url);
}

/**
 * Starts the Google OAuth 2.0 authorization-code flow.
 * Requires an existing DailyTools admin session; the state is stored in a short-lived,
 * HTTP-only, SameSite=Lax cookie and never accepted from the query string.
 */
export async function GET(req: Request) {
  const auth = requireAdmin(req);
  if (auth instanceof NextResponse) return auth;

  const { state, cookieValue, expiresAt } = createState();
  let authorizationUrl: string;
  try {
    authorizationUrl = buildAuthorizationUrl(state);
  } catch {
    // Missing or invalid OAuth configuration — report it without exposing details.
    return backToSettings(req, "error", "not_configured");
  }

  const res = NextResponse.redirect(authorizationUrl);
  res.cookies.set(GSC_STATE_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/admin/gsc",
    maxAge: Math.floor(GSC_STATE_TTL_MS / 1000),
    expires: new Date(expiresAt),
  });
  return res;
}
