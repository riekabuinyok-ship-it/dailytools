import { describe, expect, it } from "vitest";
import { TOOLS, CATEGORIES } from "@/data/tools";
import { breadcrumbJsonLd, canonicalUrl, isIndexable, shouldIncludeInSitemap, toolJsonLd } from "@/lib/seo";
import { sanitizeSearchTerm, SESSION_TIMEOUT_MS } from "@/lib/analytics";
import { browserFromUA, classifySource, deviceTypeFromUA, osFromUA, referrerDomain } from "@/lib/analytics-server";
import { analyticsEventSchema } from "@/lib/validation";
import { GUIDES } from "@/content/guides";

describe("SEO", () => {
  it("every tool has a unique title, description, slug and primary keyword", () => {
    const titles = new Set(TOOLS.map(t => t.seoTitle ?? `${t.name} — Free Online Tool`));
    const descriptions = new Set(TOOLS.map(t => t.seoDescription ?? t.shortDescription));
    const slugs = new Set(TOOLS.map(t => t.slug));
    const keywords = new Set(TOOLS.map(t => t.seo.primaryKeyword));
    expect(titles.size).toBe(TOOLS.length);
    expect(descriptions.size).toBe(TOOLS.length);
    expect(slugs.size).toBe(TOOLS.length);
    expect(keywords.size).toBe(TOOLS.length);
  });

  it("every tool has keyword targeting, original content, instructions, example and FAQs", () => {
    for (const t of TOOLS) {
      expect(t.seo.primaryKeyword.length).toBeGreaterThan(2);
      expect(t.seo.secondaryKeywords.length).toBeGreaterThan(0);
      expect(t.seo.relatedPhrases.length).toBeGreaterThan(0);
      expect(["informational", "transactional", "navigational", "commercial"]).toContain(t.seo.searchIntent);
      expect(t.seo.how.length).toBeGreaterThan(40);
      expect(t.seo.who.length).toBeGreaterThan(20);
      expect(t.seo.limits.length).toBeGreaterThan(20);
      expect(t.instructions.length).toBeGreaterThanOrEqual(3);
      expect(t.example.input.length).toBeGreaterThan(5);
      expect(t.example.result.length).toBeGreaterThan(5);
      expect(t.faqs.length).toBeGreaterThanOrEqual(4);
    }
  });

  it("canonical URLs are absolute and stable", () => {
    expect(canonicalUrl("/word-tools/word-unscrambler")).toBe(`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example"}/word-tools/word-unscrambler`);
    expect(canonicalUrl("tools")).toContain("/tools");
  });

  it("indexing rules exclude inactive, noindex and unavailable tools", () => {
    const base = TOOLS[0];
    expect(isIndexable(base)).toBe(true);
    expect(shouldIncludeInSitemap(base)).toBe(true);
    expect(isIndexable({ ...base, noIndex: true })).toBe(false);
    expect(isIndexable({ ...base, unavailable: true })).toBe(false);
    expect(isIndexable({ ...base, active: false })).toBe(false);
    expect(shouldIncludeInSitemap({ ...base, sitemapInclude: false })).toBe(false);
  });

  it("tool structured data is valid and contains no invented ratings", () => {
    const tool = TOOLS.find(t => t.slug === "age-calculator")!;
    const cat = CATEGORIES.find(c => c.slug === tool.category)!;
    const ld = toolJsonLd(tool, cat) as { "@context": string; "@graph": Record<string, unknown>[] };
    expect(ld["@context"]).toBe("https://schema.org");
    const types = ld["@graph"].map(g => g["@type"]);
    expect(types).toContain("WebPage");
    expect(types).toContain("SoftwareApplication");
    expect(types).toContain("BreadcrumbList");
    // Every tool now ships genuine, unique FAQs, so FAQPage is emitted by default.
    expect(types).toContain("FAQPage");
    const serialized = JSON.stringify(ld);
    expect(serialized).not.toMatch(/aggregateRating|review|ratingValue|award/i);
    const crumbs = ld["@graph"].find(g => g["@type"] === "BreadcrumbList") as { itemListElement: { position: number; name: string; item: string }[] };
    expect(crumbs.itemListElement.map(i => i.position)).toEqual([1, 2, 3]);
    expect(crumbs.itemListElement[2].item).toContain(`/age-calculators/age-calculator`);

    // The FAQ entries must be the tool's own questions, not invented ones.
    const faq = ld["@graph"].find(g => g["@type"] === "FAQPage") as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq.mainEntity.map(q => q.name)).toEqual(tool.faqs.map(f => f.q));

    // Administrators can still switch it off per tool.
    const withoutFaq = toolJsonLd({ ...tool, faqSchema: false }, cat) as { "@graph": Record<string, unknown>[] };
    expect(withoutFaq["@graph"].some(g => g["@type"] === "FAQPage")).toBe(false);
  });

  it("breadcrumbs build correct positions", () => {
    const b = breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }]) as { itemListElement: { position: number }[] };
    expect(b.itemListElement[1].position).toBe(2);
  });

  it("guides have unique slugs and content", () => {
    expect(new Set(GUIDES.map(g => g.slug)).size).toBe(GUIDES.length);
    for (const g of GUIDES) { expect(g.sections.length).toBeGreaterThan(1); expect(g.title.length).toBeGreaterThan(10); }
  });

  it("no tool or guide URL points at admin or API routes", () => {
    for (const t of TOOLS) expect(`${t.category}/${t.slug}`).not.toMatch(/admin|api/);
    for (const g of GUIDES) expect(g.slug).not.toMatch(/admin|api/);
  });
});

describe("analytics privacy and classification", () => {
  it("search terms are sanitised (no emails, long digit runs or long input)", () => {
    expect(sanitizeSearchTerm("Age Calculator")).toBe("age calculator");
    expect(sanitizeSearchTerm("contact me at jane@example.com")).not.toContain("@");
    expect(sanitizeSearchTerm("my number is 5551234567")).not.toMatch(/\d{3,}/);
    expect(sanitizeSearchTerm("x".repeat(200)).length).toBeLessThanOrEqual(60);
  });

  it("event schema strips unknown fields and never accepts tool inputs", () => {
    const parsed = analyticsEventSchema.safeParse({
      eventType: "tool_use", toolSlug: "age-calculator", sessionId: "abcdefgh1234", consent: true,
      names: ["Alice"], dateOfBirth: "1990-01-01", entries: "secret", searchTerm: "x",
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      const data = parsed.data as Record<string, unknown>;
      expect(data.names).toBeUndefined();
      expect(data.dateOfBirth).toBeUndefined();
      expect(data.entries).toBeUndefined();
    }
    expect(analyticsEventSchema.safeParse({ eventType: "not_a_real_event", sessionId: "abcdefgh1234", consent: true }).success).toBe(false);
  });

  it("classifies traffic sources without inventing data", () => {
    expect(classifySource("https://www.google.com/search?q=age", {})).toMatchObject({ medium: "organic", source: "google.com" });
    expect(classifySource("https://www.bing.com/search?q=age", {})).toMatchObject({ medium: "organic" });
    expect(classifySource("https://example.com/post", {})).toMatchObject({ medium: "referral", source: "example.com" });
    expect(classifySource("", {})).toMatchObject({ source: "(direct)", medium: "(none)" });
    expect(classifySource("", { source: "newsletter", medium: "email", campaign: "spring" })).toMatchObject({ source: "newsletter", medium: "email", campaign: "spring" });
    expect(referrerDomain("https://www.example.com/x")).toBe("example.com");
  });

  it("derives device, browser and OS from the user agent", () => {
    expect(deviceTypeFromUA("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Mobile")).toBe("mobile");
    expect(deviceTypeFromUA("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe("tablet");
    expect(deviceTypeFromUA("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
    expect(browserFromUA("Mozilla/5.0 Chrome/120 Safari/537.36")).toBe("Chrome");
    expect(browserFromUA("Mozilla/5.0 Firefox/121.0")).toBe("Firefox");
    expect(osFromUA("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)")).toBe("macOS");
  });

  it("documents a 30-minute session window", () => {
    expect(SESSION_TIMEOUT_MS).toBe(30 * 60 * 1000);
  });
});
