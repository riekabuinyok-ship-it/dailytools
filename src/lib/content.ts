import { unstable_cache } from "next/cache";
import { CATEGORIES, HOME_FAQS, TOOLS, type CategoryDef, type ToolDef } from "@/data/tools";
import { getPrisma } from "./prisma";

export interface SiteContent {
  headline: string; siteTitle: string; siteDescription: string; contactEmail: string; maintenance: boolean;
  sections: { popular: boolean; categories: boolean; allTools: boolean; why: boolean; faq: boolean };
  faqs: { q: string; a: string }[];
  categories: CategoryDef[];
  tools: ToolDef[];
  adsense: { publisher: string; header: string; homepage: string; sidebar: string; footer: string };
}
export const CONTENT_TAG = "site-content";

function defaults(): SiteContent {
  return {
    headline: "Everything You Need, All in One Place.",
    siteTitle: "DailyTools — Free Online Tools | Age Calculator, Word Tools, Wheels & Converters",
    siteDescription: "Free online tools to calculate your age, unscramble words, generate creative names, spin random wheels and convert units. Fast, free and no sign-up — your inputs stay in your browser.",
    contactEmail: "", maintenance: false,
    sections: { popular: true, categories: true, allTools: true, why: true, faq: true },
    faqs: HOME_FAQS.map(f => ({ q: f.q, a: f.a })),
    categories: CATEGORIES, tools: TOOLS,
    adsense: { publisher: "", header: "", homepage: "", sidebar: "", footer: "" },
  };
}
const bool = (v: string | undefined, fallback: boolean) => (v === undefined || v === "" ? fallback : v === "true");

async function load(): Promise<SiteContent> {
  const base = defaults();
  const prisma = getPrisma();
  if (!prisma) return base;
  try {
    const [settings, faqs, cats, tools] = await Promise.all([
      prisma.siteSetting.findMany(), prisma.fAQ.findMany({ where: { isActive: true }, orderBy: { displayOrder: "asc" } }),
      prisma.category.findMany(), prisma.tool.findMany(),
    ]);
    const s = Object.fromEntries(settings.map(x => [x.key, x.value]));
    const toolRows = new Map(tools.map(t => [t.slug, t]));
    const catRows = new Map(cats.map(c => [c.slug, c]));
    const mergedTools: ToolDef[] = TOOLS.map(def => {
      const row = toolRows.get(def.slug);
      if (!row) return def;
      let seo = def.seo;
      if (row.seoKeywords) {
        try {
          const parsed = JSON.parse(row.seoKeywords) as Partial<typeof def.seo>;
          seo = { ...def.seo, ...parsed };
        } catch { /* keep defaults when the stored JSON is invalid */ }
      }
      // Admin-editable FAQs and worked example (stored as JSON, validated on read).
      let faqs = def.faqs;
      if (row.faqs) {
        try {
          const parsed = JSON.parse(row.faqs) as { q: string; a: string }[];
          if (Array.isArray(parsed) && parsed.every(f => typeof f?.q === "string" && typeof f?.a === "string") && parsed.length) faqs = parsed;
        } catch { /* keep defaults when the stored JSON is invalid */ }
      }
      let example = def.example;
      if (row.example) {
        try {
          const parsed = JSON.parse(row.example) as { input: string; result: string };
          if (typeof parsed?.input === "string" && typeof parsed?.result === "string" && parsed.input) example = parsed;
        } catch { /* keep defaults when the stored JSON is invalid */ }
      }
      return {
        ...def,
        name: row.name || def.name, shortDescription: row.shortDescription || def.shortDescription,
        fullDescription: row.fullDescription || def.fullDescription,
        instructions: row.instructions ? row.instructions.split("\n").filter(Boolean) : def.instructions,
        popular: row.isPopular, featured: row.isFeatured, active: row.isActive,
        order: row.displayOrder || def.order,
        seoTitle: row.seoTitle || def.seoTitle, seoDescription: row.seoDescription || def.seoDescription,
        faqs, example,
        accuracy: row.accuracy || def.accuracy,
        seo: {
          ...seo,
          how: row.explanation || seo.how,
          who: row.whoItsFor || seo.who,
          limits: row.limitations || seo.limits,
        },
        noIndex: row.noIndex, canonicalOverride: row.canonicalOverride || undefined,
        sitemapInclude: row.sitemapInclude, unavailable: row.isUnavailable, faqSchema: row.faqSchema,
      };
    }).filter(t => t.active !== false).sort((a, b) => a.order - b.order);
    const mergedCats: CategoryDef[] = CATEGORIES.map(def => {
      const row = catRows.get(def.slug);
      if (!row) return def;
      return { ...def, name: row.name || def.name, description: row.description || def.description, icon: row.icon || def.icon, active: row.isActive };
    }).filter(c => c.active !== false);
    // Categories created in the admin (not in the code registry) are shown too; they simply have no tools yet.
    for (const row of cats) {
      if (CATEGORIES.some(c => c.slug === row.slug) || !row.isActive) continue;
      mergedCats.push({ slug: row.slug, name: row.name, short: row.description || row.name, description: row.description || row.name, icon: row.icon, active: row.isActive });
    }
    return {
      ...base,
      headline: s["homepage.headline"] || base.headline,
      siteTitle: s["site.title"] || base.siteTitle,
      siteDescription: s["site.description"] || base.siteDescription,
      contactEmail: s["site.contactEmail"] ?? base.contactEmail,
      maintenance: bool(s["site.maintenance"], false),
      sections: {
        popular: bool(s["homepage.showPopular"], true), categories: bool(s["homepage.showCategories"], true),
        allTools: bool(s["homepage.showAllTools"], true), why: bool(s["homepage.showWhy"], true), faq: bool(s["homepage.showFaq"], true),
      },
      faqs: faqs.length ? faqs.map(f => ({ q: f.question, a: f.answer })) : base.faqs,
      categories: mergedCats, tools: mergedTools,
      adsense: { publisher: s["adsense.publisher"] ?? "", header: s["adsense.slots.header"] ?? "", homepage: s["adsense.slots.homepage"] ?? "", sidebar: s["adsense.slots.sidebar"] ?? "", footer: s["adsense.slots.footer"] ?? "" },
    };
  } catch { return base; }
}
/** Cached site content; invalidated by admin writes via revalidateTag(CONTENT_TAG). */
export const getSiteContent = unstable_cache(load, [CONTENT_TAG], { revalidate: 3600, tags: [CONTENT_TAG] });
