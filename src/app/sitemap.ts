import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/content";
import { GUIDES } from "@/content/guides";
import { getPrisma } from "@/lib/prisma";
import { shouldIncludeInSitemap } from "@/lib/seo";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";
  const content = await getSiteContent();
  const now = new Date();

  // Use database updatedAt timestamps when available; fall back to "now" without a database.
  const updated = new Map<string, Date>();
  const prisma = getPrisma();
  if (prisma) {
    try {
      const rows = await prisma.tool.findMany({ select: { slug: true, updatedAt: true } });
      for (const r of rows) updated.set(r.slug, r.updatedAt);
    } catch { /* ignore */ }
  }

  const statics = ["", "/tools", "/categories", "/guides", "/about", "/contact", "/privacy-policy", "/terms", "/cookie-policy"]
    .map(p => ({ url: `${base}${p}`, lastModified: now, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.7 }));
  const cats = content.categories.map(c => ({ url: `${base}/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.9 }));
  const tools = content.tools
    .filter(t => shouldIncludeInSitemap(t))
    .map(t => ({ url: `${base}/${t.category}/${t.slug}`, lastModified: updated.get(t.slug) ?? now, changeFrequency: "monthly" as const, priority: t.popular ? 0.9 : 0.8 }));
  const guides = GUIDES.map(g => ({ url: `${base}/guides/${g.slug}`, lastModified: new Date(g.updated), changeFrequency: "monthly" as const, priority: 0.6 }));

  return [...statics, ...cats, ...tools, ...guides];
}
