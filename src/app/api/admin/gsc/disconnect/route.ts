import { NextResponse } from "next/server";
import { logActivity, noDb, requireAdmin } from "@/lib/admin-guard";
import { getPrisma } from "@/lib/prisma";
import { clearAccessTokenCache } from "@/lib/gsc";
import { clearConnection, removeLegacyServiceAccountKeys } from "@/lib/gsc-oauth";

export const dynamic = "force-dynamic";

/**
 * Disconnects Google Search Console: deletes the encrypted refresh token and connection
 * metadata. Unrelated site settings and analytics records are left untouched.
 */
export async function POST(req: Request) {
  const auth = requireAdmin(req); // includes the Origin/Host CSRF check for state-changing requests
  if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma();
  if (!prisma) return noDb();

  try {
    await clearConnection();
    await removeLegacyServiceAccountKeys();
    clearAccessTokenCache();
    await logActivity("gsc.disconnect", "Disconnected Google Search Console", auth.email);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not disconnect Google Search Console. Please try again." }, { status: 500 });
  }
}
