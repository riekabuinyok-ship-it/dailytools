import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { contactSchema } from "@/lib/validation";
import { clientIp, rateLimit } from "@/lib/rate-limit";
// Messages are stored when DATABASE_URL is configured. Add an SMTP/email provider here if you want email notifications.
export async function POST(req: Request) {
  const limit = rateLimit(`contact:${clientIp(req)}`, 5, 10 * 60 * 1000);
  if (!limit.ok) return NextResponse.json({ error: "Too many messages sent. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  const parsed = contactSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Please complete your name, a valid email and a message." }, { status: 400 });
  const prisma = getPrisma();
  if (prisma) {
    try { await prisma.contactMessage.create({ data: parsed.data }); }
    catch { return NextResponse.json({ error: "Could not save your message right now. Please try again later." }, { status: 500 }); }
  }
  return NextResponse.json({ ok: true });
}
