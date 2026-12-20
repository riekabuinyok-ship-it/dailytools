# DailyTools — SEO audit report

**Site:** https://www.dailytools.art/
**Date:** 20 December 2026
**Method:** automated crawl of every public URL (`npm run seo:audit`), unit tests against the real tool logic, and Lighthouse lab runs against the live deployment.

---

## 1. Summary

| Check | Result |
|---|---|
| Public pages crawled | 53 |
| Errors | 0 |
| Warnings | 0 |
| Broken internal links | 0 |
| Pages returning 200 | 53 / 53 |
| Sitemap entries | 53 (no `/admin`, no `/api`) |
| Lighthouse — homepage | Performance 88 · Accessibility 100 · SEO 100 |
| Lighthouse — tool page | Performance 87 · Accessibility 100 · SEO 100 |
| Cumulative Layout Shift | 0 on both pages |
| Unit tests | 39 passing |

---

## 2. Issues found and fixed

### Content accuracy

| # | Severity | Issue | Affected URL(s) | Status |
|---|---|---|---|---|
| 1 | High | Word Unscrambler example claimed `AELPP` produces **APPEAL**. APPEAL needs two A's, so it is impossible without a blank tile. | `/word-tools/word-unscrambler` | **Fixed** — example now uses AEPLP; a FAQ explains that APPEAL only appears with one blank. Verified against the bundled 274,813-word dictionary. |
| 2 | High | All 36 tool pages used the same four template instructions, including "adjust the options (length, units, counts or names)" — controls that do not exist on most tools. | all 36 tool pages | **Fixed** — every tool now has 3–5 instructions written for its own controls. |
| 3 | High | All 36 tool pages shared three boilerplate FAQs plus one near-identical question. | all 36 tool pages | **Fixed** — 5–7 unique FAQs per tool (190+ in total); a test fails if any question is reused across tools. |
| 4 | Medium | Intro paragraphs were generated from a template ("…on DailyTools is free, works instantly…"). | all 36 tool pages | **Fixed** — each tool has an original introduction. |
| 5 | Medium | No accuracy or limitations information specific to each tool. | all 36 tool pages | **Fixed** — new "Accuracy" section per tool. |
| 6 | High | Examples were not verified to be reproducible. | all 36 tool pages | **Fixed** — every worked example was executed against the real tool logic (dictionary lookups, date arithmetic, unit conversion, random-tool guarantees) before being written. |

### Privacy statements

| # | Severity | Issue | Affected URL(s) | Status |
|---|---|---|---|---|
| 7 | High | Homepage claimed inputs are "never stored **or tracked**" while anonymous usage counters are recorded. | `/` | **Fixed** — now states that inputs stay in the browser and that anonymous usage counts are recorded. |
| 8 | Medium | Consent banner said analytics "only run with your consent" without disclosing the always-on anonymous counters. | all pages (banner) | **Fixed** — banner now distinguishes the three data categories. |
| 9 | Medium | Privacy policy did not mention the per-tool aggregate counters. | `/privacy-policy` | **Fixed** — new section separating private inputs, anonymous counters and consent-gated cookies. |
| 10 | Low | Tool pages made no privacy statement at all. | all 36 tool pages | **Fixed** — each page states what is and is not sent. |
| 11 | Low | Footer badge read "All tools free & private". | all pages | **Fixed** — "All tools free · inputs stay on your device". |

### Technical SEO

| # | Severity | Issue | Affected URL(s) | Status |
|---|---|---|---|---|
| 12 | Critical | `NEXT_PUBLIC_SITE_URL` pointed at the Vercel preview domain, so canonicals, sitemap, Open Graph and structured data advertised the wrong host. | site-wide | **Fixed** — set to `https://www.dailytools.art`; verified on the live site. |
| 13 | High | Homepage had no canonical tag. | `/` | **Fixed** |
| 14 | Medium | Static pages (tools, categories, guides, about, contact, legal) had no Open Graph or Twitter card metadata. | 9 pages | **Fixed** — shared `pageMetadata()` helper. |
| 15 | Medium | FAQPage structured data was never emitted, even where genuine FAQs existed. | all 36 tool pages | **Fixed** — now emitted from the tool's real FAQs; a test asserts the schema questions match the visible ones. |
| 16 | Medium | 16 tool pages had meta descriptions under 50 characters. | e.g. `/random-wheels/yes-no-wheel` (34), `/unit-converters/speed-converter` (39) | **Fixed** — descriptions are now built from each tool's own introduction. |
| 17 | Medium | Contact page had only 137 words of visible text. | `/contact` | **Fixed** — added four explanatory sections. |
| 18 | Low | Guide title was 75 characters. | `/guides/how-exact-age-is-calculated` | **Fixed** — shorter SEO title, long headline kept as H1. |
| 19 | Low | No custom 404 page. | unknown URLs | **Fixed** — branded 404 with popular-tool links; verified to return HTTP 404. |
| 20 | — | Sitemap and robots.txt were already correct (all public pages included, `/admin` and `/api` excluded). | — | **No change needed** |

### Performance and accessibility

| # | Severity | Issue | Affected URL(s) | Status |
|---|---|---|---|---|
| 21 | High | The Material Symbols icon font downloaded **1.1 MB** on every page — 76% of homepage weight. Google's `text=` subsetting did not reduce it (ligature fonts do not subset). | site-wide | **Fixed** — icons are now inline SVG (Lucide). Homepage weight fell from 1,479 KiB to **367 KiB**; FCP 3.6 s → 1.7 s. |
| 22 | Medium | The usage-statistics card could shift layout when numbers arrived. | all 36 tool pages | **Fixed** — fixed-height placeholders; measured CLS is 0. |
| 23 | Low | No image alt-text issues exist — the site uses inline SVG icons and no raster images. | — | **Verified, nothing to fix** |

### Admin tooling

| # | Severity | Issue | Affected URL(s) | Status |
|---|---|---|---|---|
| 24 | High | There was no SEO audit view for administrators. | `/admin` | **Fixed** — new `/admin/seo` dashboard crawls live pages and reports missing/duplicate titles and descriptions, missing or multiple H1s, thin and duplicated content, broken internal links, missing canonicals, noindex blocks, images without alt text and sitemap coverage. |
| 25 | Medium | Administrators could not edit FAQs, worked examples or accuracy notes without changing code. | `/admin/seo` | **Fixed** — new database columns and an inline editor for titles, descriptions, canonicals, indexing flags, introductions, explanations, limitations, accuracy, examples and FAQs. |

---

## 3. Verification performed

- **Crawl:** `npm run seo:audit -- https://www.dailytools.art` — 53 pages, 0 errors, 0 warnings, 0 broken links.
- **Redirects:** `https://dailytools.art/*` → 308 → `https://www.dailytools.art/*` (path preserved).
- **404s:** `/does-not-exist` and `/word-tools/nope` both return HTTP 404.
- **Admin protection:** `/admin` returns 307 to `/admin/login`.
- **Sitemap:** 53 `<loc>` entries, zero `/admin` or `/api` entries.
- **Robots:** `Allow: /`, `Disallow: /admin`, `Disallow: /api/`, sitemap declared.
- **Structured data:** WebPage, SoftwareApplication, BreadcrumbList and FAQPage on tool pages; no ratings, reviews or unsupported claims.
- **Lighthouse (lab, simulated throttling):** homepage 88/100/100, tool page 87/100/100, CLS 0 on both.
- **Tests:** 39 passing, including guards for unique content, unique metadata, accurate privacy wording and icon coverage.

## 4. Not verified / known limitations

- **Field Core Web Vitals were not measured.** Only Lighthouse lab data is reported; real-user CWV requires traffic and a CrUX report.
- **Total Blocking Time remains high** (430 ms homepage, 490 ms tool page) — this is JavaScript hydration cost and is the main remaining performance weakness.
- **The production database is not connected yet**, so the public usage statistics show zero and admin content editing is unavailable until `DATABASE_URL` is set.
- **Content was verified by script, not by a human editor.** Every example and numeric claim was executed against the real logic, but the prose has not been independently proofread.
- Sitemap and robots.txt revalidate hourly; changes to tools appear after the next revalidation.
