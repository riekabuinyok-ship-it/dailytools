import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { logActivity, noDb, refreshSite, requireAdmin } from "@/lib/admin-guard";
import { toolSchema } from "@/lib/validation";
import { CATEGORIES } from "@/data/tools";

export async function POST(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const parsed = toolSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues.map(i => i.message).join(", ") }, { status: 400 });
  const d = parsed.data;
  try {
    let cat = await prisma.category.findUnique({ where: { slug: d.categorySlug } });
    if (!cat) {
      // Auto-create the category on first use so a fresh database is usable immediately.
      const reg = CATEGORIES.find(c => c.slug === d.categorySlug);
      cat = await prisma.category.create({ data: { name: reg?.name ?? d.categorySlug, slug: d.categorySlug, description: reg?.description ?? "", displayOrder: CATEGORIES.findIndex(c => c.slug === d.categorySlug) } });
    }
    const seoFields = {
      seoKeywords: d.seoKeywords ? JSON.stringify(d.seoKeywords) : "",
      explanation: d.explanation, whoItsFor: d.whoItsFor, limitations: d.limitations, accuracy: d.accuracy,
      faqs: d.faqs ? JSON.stringify(d.faqs) : "",
      example: d.example ? JSON.stringify(d.example) : "",
      noIndex: d.noIndex, canonicalOverride: d.canonicalOverride, sitemapInclude: d.sitemapInclude,
      isUnavailable: d.isUnavailable, faqSchema: d.faqSchema,
    };
    const base = { name: d.name, shortDescription: d.shortDescription, fullDescription: d.fullDescription, seoTitle: d.seoTitle, seoDescription: d.seoDescription, instructions: d.instructions, icon: d.icon, isFeatured: d.isFeatured, isPopular: d.isPopular, isActive: d.isActive, displayOrder: d.displayOrder };
    const tool = await prisma.tool.upsert({
      where: { categoryId_slug: { categoryId: cat.id, slug: d.slug } },
      update: { ...base, ...seoFields },
      create: { categoryId: cat.id, slug: d.slug, ...base, ...seoFields },
    });
    await logActivity("tool.upsert", `${tool.name} (${tool.slug})`, auth.email);
    refreshSite();
    return NextResponse.json({ ok: true, tool });
  } catch (e: any) { return NextResponse.json({ error: e.message ?? "Failed to save tool." }, { status: 500 }); }
}
export async function DELETE(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing tool id." }, { status: 400 });
  const tool = await prisma.tool.delete({ where: { id } }).catch(() => null);
  if (!tool) return NextResponse.json({ error: "Tool not found." }, { status: 404 });
  await logActivity("tool.delete", `${tool.name} (${tool.slug})`, auth.email);
  refreshSite();
  return NextResponse.json({ ok: true });
}
