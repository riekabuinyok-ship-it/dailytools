import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { logActivity, noDb, refreshSite, requireAdmin } from "@/lib/admin-guard";
import { faqSchema } from "@/lib/validation";
export async function POST(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const parsed = faqSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues.map(i => i.message).join(", ") }, { status: 400 });
  const faq = await prisma.fAQ.create({ data: parsed.data });
  await logActivity("faq.create", faq.question, auth.email);
  refreshSite();
  return NextResponse.json({ ok: true, faq });
}
export async function DELETE(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const id = new URL(req.url).searchParams.get("id"); if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  await prisma.fAQ.delete({ where: { id } }).catch(() => null);
  await logActivity("faq.delete", id, auth.email);
  refreshSite();
  return NextResponse.json({ ok: true });
}
