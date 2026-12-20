import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySession } from "./auth";
import { getPrisma } from "./prisma";
import { CONTENT_TAG } from "./content";
import { revalidateTag } from "next/cache";

/** Verifies the signed session cookie and, for state-changing requests, that the Origin matches the Host (CSRF defence). */
export function requireAdmin(req?: Request): { email: string } | NextResponse {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) return NextResponse.json({ error: "Unauthorized. Please sign in." }, { status: 401 });
  if (req && req.method !== "GET") {
    const origin = req.headers.get("origin");
    const host = req.headers.get("host");
    if (origin && host) {
      try { if (new URL(origin).host !== host) return NextResponse.json({ error: "Cross-origin request rejected." }, { status: 403 }); }
      catch { return NextResponse.json({ error: "Invalid origin." }, { status: 403 }); }
    }
  }
  return { email: session.email };
}
export async function logActivity(action: string, description: string, email: string) {
  const prisma = getPrisma(); if (!prisma) return;
  try {
    const user = await prisma.adminUser.findUnique({ where: { email } });
    await prisma.adminActivity.create({ data: { adminUserId: user?.id ?? null, action, description } });
  } catch {}
}
/** Publish admin changes to the cached public site. */
export function refreshSite() { try { revalidateTag(CONTENT_TAG); } catch {} }
export function noDb() { return NextResponse.json({ error: "Database is not configured (DATABASE_URL is unset). Set it and run prisma migrations + seed — see README." }, { status: 503 }); }
