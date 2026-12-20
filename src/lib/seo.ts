import type { CategoryDef, ToolDef } from "@/data/tools";

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";

/** Resolved at call time so runtime configuration is always honoured. */
export function siteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL;
}

/** Absolute canonical URL for a path. */
export function canonicalUrl(path: string): string {
  return `${siteUrl()}${path.startsWith("/") ? path : `/${path}`}`;
}

/** A page is indexable when it is active, not marked noindex and not temporarily unavailable. */
export function isIndexable(tool: ToolDef): boolean {
  return tool.active !== false && !tool.noIndex && !tool.unavailable;
}
/** Sitemap inclusion additionally respects the explicit sitemap flag. */
export function shouldIncludeInSitemap(tool: ToolDef): boolean {
  return isIndexable(tool) && tool.sitemapInclude !== false;
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, name: item.name, item: canonicalUrl(item.path) })),
  };
}

/** WebPage + SoftwareApplication + BreadcrumbList (+ FAQPage only when explicitly enabled). */
export function toolJsonLd(tool: ToolDef, cat: CategoryDef) {
  const pageUrl = canonicalUrl(`/${tool.category}/${tool.slug}`);
  const graph: Record<string, unknown>[] = [
    { "@type": "WebPage", "@id": `${pageUrl}#webpage`, url: pageUrl, name: tool.seoTitle ?? `${tool.name} — Free Online Tool`, description: tool.seoDescription ?? tool.shortDescription, isPartOf: { "@id": `${siteUrl()}/#website` }, about: tool.seo.primaryKeyword },
    { "@type": "SoftwareApplication", name: tool.name, applicationCategory: "UtilitiesApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }, description: tool.shortDescription, url: pageUrl },
    breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: cat.name, path: `/${cat.slug}` }, { name: tool.name, path: `/${tool.category}/${tool.slug}` }]),
  ];
  if (tool.faqSchema && tool.faqs.length) {
    graph.push({ "@type": "FAQPage", mainEntity: tool.faqs.map(f => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) });
  }
  return { "@context": "https://schema.org", "@graph": graph };
}

export function organizationJsonLd() {
  return { "@type": "Organization", name: "DailyTools", url: siteUrl(), slogan: "Everyday tools. One simple destination." };
}
export function websiteJsonLd() {
  const base = siteUrl();
  return { "@type": "WebSite", name: "DailyTools", url: base, potentialAction: { "@type": "SearchAction", target: `${base}/tools?q={query}`, "query-input": "required name=query" } };
}
