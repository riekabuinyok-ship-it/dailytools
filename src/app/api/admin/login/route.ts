import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { envAdminEmail, envAdminPasswordHash, SESSION_COOKIE, sessionCookieOptions, signSession, verifyPassword } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  const ip = clientIp(req);
  const limit = rateLimit(`login:${ip}`, 8, 10 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many sign-in attempts. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  const parsed = loginSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  const { email, password } = parsed.data; const normalized = email.trim().toLowerCase();
  const prisma = getPrisma();
  let ok = false;
  if (prisma) {
    try {
      const user = await prisma.adminUser.findUnique({ where: { email: normalized } });
      if (user?.isActive && await verifyPassword(password, user.passwordHash)) {
        ok = true;
        await prisma.adminUser.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
        await prisma.adminActivity.create({ data: { adminUserId: user.id, action: "login", description: "Admin signed in", ipAddress: ip === "unknown" ? null : ip } });
      }
    } catch { /* fall through to env admin */ }
  }
  if (!ok && normalized && normalized === envAdminEmail()) {
    const stored = envAdminPasswordHash();
    if (stored && await verifyPassword(password, stored)) ok = true;
  }
  if (!ok) {
    // Constant-ish delay to slow brute-force attempts.
    await new Promise(r => setTimeout(r, 400));
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  cookies().set(SESSION_COOKIE, signSession(normalized), sessionCookieOptions());
  return NextResponse.json({ ok: true });
}
