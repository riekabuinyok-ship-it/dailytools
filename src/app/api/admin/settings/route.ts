import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { logActivity, noDb, refreshSite, requireAdmin } from "@/lib/admin-guard";
import { settingSchema } from "@/lib/validation";
const ALLOWED_KEYS = new Set([
  "site.name", "site.tagline", "site.title", "site.description", "site.contactEmail", "site.maintenance",
  "homepage.headline", "homepage.showPopular", "homepage.showCategories", "homepage.showAllTools", "homepage.showWhy", "homepage.showFaq",
  "seo.robots", "seo.canonical", "seo.socialImage",
  "adsense.publisher", "adsense.slots.header", "adsense.slots.homepage", "adsense.slots.sidebar", "adsense.slots.footer",
  "analytics.retentionDays", "analytics.countryDetection", "analytics.requireConsent", "reporting.timezone",
  // Search Console property only. OAuth tokens and metadata are written exclusively by the OAuth callback.
  "GSC_SITE_URL", "BING_SITE_VERIFICATION",
]);
export async function POST(req: Request) {
  const auth = requireAdmin(req); if (auth instanceof NextResponse) return auth;
  const prisma = getPrisma(); if (!prisma) return noDb();
  const parsed = settingSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid setting." }, { status: 400 });
  if (!ALLOWED_KEYS.has(parsed.data.key)) return NextResponse.json({ error: `Unknown setting key '${parsed.data.key}'.` }, { status: 400 });
  await prisma.siteSetting.upsert({ where: { key: parsed.data.key }, update: { value: parsed.data.value }, create: parsed.data });
  await logActivity("settings.update", `Set ${parsed.data.key}`, auth.email);
  refreshSite();
  return NextResponse.json({ ok: true });
}
