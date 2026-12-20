/**
 * Server-side SEO auditor.
 *
 * Crawls the real, rendered pages of this site and reports concrete issues:
 * missing or duplicate titles and descriptions, missing H1s, thin or duplicated
 * content, broken internal links, missing or wrong canonicals, pages blocked from
 * indexing, images without alt text and sitemap coverage.
 *
 * Nothing here is assumed — every value is read from the HTML that visitors receive.
 */
import { TOOLS, CATEGORIES } from "@/data/tools";
import { GUIDES } from "@/content/guides";

export type Severity = "error" | "warning" | "info";

export interface AuditIssue {
  check: string;
  severity: Severity;
  message: string;
  url: string;
}

export interface PageAudit {
  url: string;
  path: string;
  status: number;
  title: string | null;
  description: string | null;
  canonical: string | null;
  robots: string | null;
  h1Count: number;
  h1Text: string | null;
  wordCount: number;
  images: number;
  imagesMissingAlt: number;
  inSitemap: boolean;
  contentHash: string;
  issues: AuditIssue[];
}

export interface AuditReport {
  baseUrl: string;
  generatedAt: string;
  pages: PageAudit[];
  issues: AuditIssue[];
  brokenLinks: { from: string; to: string; status: number }[];
  summary: { pages: number; errors: number; warnings: number; brokenLinks: number };
}

const decode = (s: string) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&nbsp;/g, " ").trim();

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, "i")) ?? tag.match(new RegExp(`${name}\\s*=\\s*'([^']*)'`, "i"));
  return m ? decode(m[1]) : null;
}

function metaContent(html: string, key: string, by: "name" | "property"): string | null {
  const tags = html.match(/<meta\s[^>]*>/gi) ?? [];
  for (const tag of tags) {
    if ((attr(tag, by) ?? "").toLowerCase() === key.toLowerCase()) return attr(tag, "content");
  }
  return null;
}

function hash(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

/** Every canonical, public URL this site is expected to expose. */
export function expectedPaths(): string[] {
  const statics = ["/", "/tools", "/categories", "/guides", "/about", "/contact", "/privacy-policy", "/terms", "/cookie-policy"];
  const cats = CATEGORIES.map(c => `/${c.slug}`);
  const tools = TOOLS.map(t => `/${t.category}/${t.slug}`);
  const guides = GUIDES.map(g => `/guides/${g.slug}`);
  return [...statics, ...cats, ...tools, ...guides];
}

async function fetchText(url: string, timeoutMs = 15000): Promise<{ status: number; body: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { cache: "no-store", signal: controller.signal, headers: { "User-Agent": "DailyTools-SEO-Audit" } });
    return { status: res.status, body: res.ok ? await res.text() : "" };
  } catch {
    return { status: 0, body: "" };
  } finally {
    clearTimeout(timer);
  }
}

function analyse(url: string, path: string, status: number, html: string, sitemap: Set<string>): PageAudit {
  const issues: AuditIssue[] = [];
  const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "") || null;
  const description = metaContent(html, "description", "name");
  const canonicalTag = html.match(/<link\s[^>]*rel="canonical"[^>]*>/i)?.[0];
  const canonical = canonicalTag ? attr(canonicalTag, "href") : null;
  const robots = metaContent(html, "robots", "name");
  const h1s = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/gi) ?? [];
  const h1Text = h1s[0] ? decode(h1s[0].replace(/<[^>]+>/g, " ")) : null;
  const imgs = html.match(/<img\s[^>]*>/gi) ?? [];
  const imagesMissingAlt = imgs.filter(t => !attr(t, "alt") || attr(t, "alt") === "").length;

  const body = html.replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ");
  const words = decode(body).split(/\s+/).filter(w => /[a-z0-9]/i.test(w));
  const wordCount = words.length;
  const contentHash = hash(decode(body).toLowerCase().replace(/\s+/g, " ").slice(0, 6000));

  if (status !== 200) issues.push({ check: "status", severity: "error", message: `Page returned HTTP ${status || "no response"}`, url });
  if (!title) issues.push({ check: "title", severity: "error", message: "Missing <title>", url });
  else if (title.length < 15) issues.push({ check: "title", severity: "warning", message: `Title is only ${title.length} characters`, url });
  else if (title.length > 70) issues.push({ check: "title", severity: "warning", message: `Title is ${title.length} characters (over 70)`, url });
  if (!description) issues.push({ check: "description", severity: "error", message: "Missing meta description", url });
  else if (description.length < 50) issues.push({ check: "description", severity: "warning", message: `Meta description is only ${description.length} characters`, url });
  else if (description.length > 170) issues.push({ check: "description", severity: "warning", message: `Meta description is ${description.length} characters (over 170)`, url });
  if (h1s.length === 0) issues.push({ check: "h1", severity: "error", message: "No H1 heading", url });
  else if (h1s.length > 1) issues.push({ check: "h1", severity: "warning", message: `${h1s.length} H1 headings (expected one)`, url });
  if (!canonical) issues.push({ check: "canonical", severity: "error", message: "Missing canonical link", url });
  else if (!/^https?:\/\//i.test(canonical)) issues.push({ check: "canonical", severity: "error", message: `Canonical is not absolute: ${canonical}`, url });
  if (robots && /noindex/i.test(robots)) issues.push({ check: "indexing", severity: "warning", message: `Page is blocked from indexing (robots: ${robots})`, url });
  if (imagesMissingAlt > 0) issues.push({ check: "alt", severity: "warning", message: `${imagesMissingAlt} of ${imgs.length} images have no alt text`, url });
  if (wordCount < 150) issues.push({ check: "thin-content", severity: "warning", message: `Only ${wordCount} words of visible text`, url });

  const inSitemap = sitemap.has(path);
  if (!inSitemap) issues.push({ check: "sitemap", severity: "warning", message: "Not included in sitemap.xml", url });

  return { url, path, status, title, description, canonical, robots, h1Count: h1s.length, h1Text, wordCount, images: imgs.length, imagesMissingAlt, inSitemap, contentHash, issues };
}

function collectInternalLinks(html: string, baseUrl: string): string[] {
  const out = new Set<string>();
  for (const tag of html.match(/<a\s[^>]*>/gi) ?? []) {
    const href = attr(tag, "href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) continue;
    try {
      const u = new URL(href, baseUrl);
      if (u.origin !== new URL(baseUrl).origin) continue;
      if (u.pathname.startsWith("/api/") || u.pathname.startsWith("/admin") || u.pathname.startsWith("/_next")) continue;
      out.add(u.pathname);
    } catch { /* ignore malformed hrefs */ }
  }
  return [...out];
}

export async function runSeoAudit(baseUrl: string): Promise<AuditReport> {
  const base = baseUrl.replace(/\/$/, "");
  const paths = expectedPaths();

  const { body: sitemapXml } = await fetchText(`${base}/sitemap.xml`);
  const sitemap = new Set<string>();
  for (const loc of sitemapXml.match(/<loc>([^<]+)<\/loc>/g) ?? []) {
    try { sitemap.add(new URL(decode(loc.replace(/<\/?loc>/g, ""))).pathname); } catch { /* ignore */ }
  }

  const pages: PageAudit[] = [];
  const linksFrom = new Map<string, string[]>();
  const batchSize = 8;
  for (let i = 0; i < paths.length; i += batchSize) {
    const batch = paths.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(async p => ({ p, ...(await fetchText(`${base}${p}`)) })));
    for (const r of results) {
      pages.push(analyse(`${base}${r.p}`, r.p, r.status, r.body, sitemap));
      linksFrom.set(r.p, collectInternalLinks(r.body, base));
    }
  }

  // Cross-page checks
  const issues: AuditIssue[] = pages.flatMap(p => p.issues);
  const byTitle = new Map<string, string[]>();
  const byDescription = new Map<string, string[]>();
  const byContent = new Map<string, string[]>();
  for (const p of pages) {
    if (p.title) byTitle.set(p.title, [...(byTitle.get(p.title) ?? []), p.url]);
    if (p.description) byDescription.set(p.description, [...(byDescription.get(p.description) ?? []), p.url]);
    byContent.set(p.contentHash, [...(byContent.get(p.contentHash) ?? []), p.url]);
  }
  for (const [title, urls] of byTitle) if (urls.length > 1) issues.push({ check: "duplicate-title", severity: "error", message: `Title "${title}" is used on ${urls.length} pages`, url: urls.join(", ") });
  for (const [desc, urls] of byDescription) if (urls.length > 1) issues.push({ check: "duplicate-description", severity: "error", message: `Meta description is duplicated on ${urls.length} pages`, url: urls.join(", ") });
  for (const [, urls] of byContent) if (urls.length > 1) issues.push({ check: "duplicate-content", severity: "error", message: `Identical page content on ${urls.length} pages`, url: urls.join(", ") });

  // Broken internal links
  const known = new Set(paths);
  const targets = new Set<string>();
  for (const links of linksFrom.values()) for (const l of links) if (!known.has(l)) targets.add(l);
  const brokenLinks: { from: string; to: string; status: number }[] = [];
  const targetsList = [...targets];
  for (let i = 0; i < targetsList.length; i += batchSize) {
    const batch = targetsList.slice(i, i + batchSize);
    const results = await Promise.all(batch.map(async t => ({ t, ...(await fetchText(`${base}${t}`)) })));
    for (const r of results) {
      if (r.status !== 200) {
        const from = [...linksFrom.entries()].filter(([, links]) => links.includes(r.t)).map(([p]) => p);
        brokenLinks.push({ from: from.join(", ") || "(site)", to: r.t, status: r.status });
        issues.push({ check: "broken-link", severity: "error", message: `Internal link returns HTTP ${r.status || "no response"}`, url: `${base}${r.t}` });
      }
    }
  }

  const errors = issues.filter(i => i.severity === "error").length;
  const warnings = issues.filter(i => i.severity === "warning").length;
  return {
    baseUrl: base,
    generatedAt: new Date().toISOString(),
    pages,
    issues,
    brokenLinks,
    summary: { pages: pages.length, errors, warnings, brokenLinks: brokenLinks.length },
  };
}
