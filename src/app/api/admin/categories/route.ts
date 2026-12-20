import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { logActivity, noDb, refreshSite, requireAdmin } from "@/lib/admin-guard";
import { categorySchema } from "@/lib/validation";
export async function POST(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const parsed = categorySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues.map(i => i.message).join(", ") }, { status: 400 });
  const d = parsed.data;
  const record = await prisma.category.upsert({ where: { slug: d.slug }, update: d, create: d });
  await logActivity("category.upsert", `${record.name} (${record.slug})`, auth.email);
  refreshSite();
  return NextResponse.json({ ok: true, category: record });
}
export async function DELETE(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const id = new URL(req.url).searchParams.get("id"); if (!id) return NextResponse.json({ error: "Missing id." }, { status: 400 });
  const count = await prisma.tool.count({ where: { categoryId: id } });
  if (count > 0) return NextResponse.json({ error: `Category still has ${count} tool(s). Move or delete them first.` }, { status: 409 });
  const record = await prisma.category.delete({ where: { id } }).catch(() => null);
  if (!record) return NextResponse.json({ error: "Category not found." }, { status: 404 });
  await logActivity("category.delete", `${record.name} (${record.slug})`, auth.email);
  refreshSite();
  return NextResponse.json({ ok: true });
}
