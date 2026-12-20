# DailyTools

**Everyday tools. One simple destination.**

A production-ready, free online utilities platform built with Next.js (App Router), TypeScript, Tailwind CSS, PostgreSQL and Prisma. 36 fully working tools across five categories, a secure admin dashboard, a complete SEO system, first-party analytics and AdSense-ready ad slots.

## Features

- **Word Tools (7):** Word Unscrambler, Word Finder, Anagram Solver, Word Counter, Random Word Generator, Crossword Solver, Scrabble Word Finder — all search a bundled 275k-word dictionary (`public/words.txt`, generated from the MIT-licensed [`an-array-of-english-words`](https://github.com/words/an-array-of-english-words) package — see `public/words.LICENSE.txt`). No invented words.
- **Age Calculators (4):** Age Calculator, Age Difference, Days Until Birthday, Next Birthday — exact calendar arithmetic (leap years, month lengths); Feb 29 policy documented (observed Mar 1 in non-leap years).
- **Name Generators (8):** Random, Business, Baby (with saved favourites), Username, Fantasy, Gaming, Team, Brand — rule-based with curated local datasets, no AI APIs.
- **Random Wheels & Pickers (8):** Wheel of Names (canvas spin, sound + mute, fullscreen, shareable link, random segment colours), Yes/No Wheel, Random Picker, Team Picker, Giveaway Winner Picker, Random Number Generator, Decision Maker, Classroom Name Picker (no repeats until the pool resets). All use `crypto.getRandomValues`.
- **Unit Converters (9):** Length, Weight, Temperature, Speed, Area, Volume (US vs Imperial), Time (stated averages), Data Storage (SI vs IEC), Pressure — instant, with formula, note, common examples, swap, copy and clear.
- **Public site:** homepage (hero with live workbench, popular, categories, searchable tool explorer, why-us, FAQ), `/tools`, `/categories`, `/guides`, per-category and per-tool pages with breadcrumbs, original explanatory content, instructions, example, FAQ, related tools, light/dark theme, global search, About/Contact/Privacy/Terms/Cookie pages.
- **Admin (`/admin`):** signed-cookie authentication, dashboard overview, tool/category CRUD (including SEO and indexing fields), homepage + SEO settings, AdSense placements, FAQs, activity log — validated with Zod and rate-limited.

## SEO

- Unique title, meta description, canonical URL, Open Graph and Twitter/X cards on every page; per-tool keyword targeting (primary, secondary, related phrases, search intent) and original explanatory content (how results are calculated, who benefits, limitations).
- JSON-LD: `Organization`, `WebSite`, `WebPage`, `SoftwareApplication`, `BreadcrumbList`, `Article` (guides) and `FAQPage` **only** when an administrator explicitly enables it. No invented ratings, reviews or statistics.
- `/sitemap.xml` (active, indexable pages and guides only — admin, login and API routes are excluded) and `/robots.txt`.
- Indexing controls per tool: noindex, canonical override, sitemap inclusion and a “temporarily unavailable” state that hides the tool and sets noindex.
- Search engine verification meta tags via `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION`.
- Guides (`/guides`, `/guides/[slug]`) provide the scalable content architecture for future articles.

## Analytics

- **Google Analytics 4** via `NEXT_PUBLIC_GA_MEASUREMENT_ID` (never initialised with a missing/invalid id; loads only after analytics consent; single page_view per client-side navigation).
- **First-party PostgreSQL analytics** (`AnalyticsEvent`, `AnalyticsDailySummary`, `AnalyticsToolSummary`, `AnalyticsTrafficSource`, `AnalyticsSearchQuery`) with a consent banner, 30-minute sessions, anonymous visitor ids only with consent, no raw IP addresses and **no tool inputs** (names, dates of birth, words, wheel entries are never sent).
- Events: `page_view`, `session_start`, `first_visit`, `tool_view`, `tool_use`, `tool_result`, `tool_copy`, `tool_shared`, `wheel_spin`, `name_generated`, `age_calculated`, `unit_converted`, `search_performed`, `search_result_click`.
- **Admin dashboard** at `/admin/analytics` (date filters with previous-period comparison, Recharts charts, countries, devices, sources, sortable tools table, live activity, website search) plus per-tool analytics at `/admin/analytics/tools/[slug]`, CSV exports and optional Google Search Console API reporting.
- Aggregation + retention: `POST /api/analytics/aggregate` (admin or `x-cron-secret`).

## Requirements

- Node.js 18.18+ (tested on Node 26)
- PostgreSQL 14+ (admin dashboard, contact messages and analytics — all public tools work without it)

## Local setup

```bash
npm install
cp .env.example .env        # then edit values (see below)
npx prisma migrate dev --name init   # creates tables (or: npm run db:push)
npm run db:seed             # seeds 5 categories, 36 tools, FAQs, settings, admin user
npm run dev                 # http://localhost:3000
```

`npm install` runs `prisma generate` automatically (see `postinstall`).

### Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `DATABASE_URL` | for admin/DB/analytics | PostgreSQL connection string (never hardcoded) |
| `AUTH_SECRET` | for admin | ≥16-char secret used to sign admin sessions |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH` / `ADMIN_PASSWORD` | for admin | Bootstrap admin credentials |
| `NEXT_PUBLIC_SITE_URL` | recommended | Canonical base URL for metadata, sitemap, robots |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | optional | GA4 measurement id (`G-…`) |
| `GOOGLE_SITE_VERIFICATION` / `BING_SITE_VERIFICATION` | optional | Search engine verification meta tags |
| `GSC_SITE_URL` / `GSC_CLIENT_EMAIL` / `GSC_PRIVATE_KEY` | optional | Search Console API service account (or set in `/admin/settings`) |
| `CRON_SECRET` | optional | Secret for scheduled analytics aggregation |
| `NEXT_PUBLIC_ADSENSE_PUBLISHER_ID`, `NEXT_PUBLIC_ADSENSE_SLOT_*` | optional | AdSense publisher and slot ids |

### Admin login

1. Set `AUTH_SECRET`, `ADMIN_EMAIL` and `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`) in `.env`.
2. Run `npm run db:seed`, then open `/admin` → you are redirected to `/admin/login`.
   Sessions are `HttpOnly`, `SameSite=Lax`, `Secure` in production and expire after 8 hours.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` / `npm run build` / `npm start` | Development, production build, production server |
| `npm test` | Vitest unit tests (converters, age arithmetic, word logic, random tools, SEO and analytics rules) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run db:migrate` / `db:push` / `db:seed` | Prisma migrations, schema push, seeding |
| `npm run admin:hash -- <password>` | Generate a scrypt admin password hash |
| `npm run dict:build` | Regenerate `public/words.txt` |

## Database structure (`prisma/schema.prisma`)

`AdminUser`, `Category`, `Tool` (unique per category+slug, with SEO and indexing fields), `ToolUsage`, `AnalyticsEvent`, `AnalyticsDailySummary`, `AnalyticsToolSummary`, `AnalyticsTrafficSource`, `AnalyticsSearchQuery`, `SiteSetting`, `FAQ`, `AdminActivity`, `ContactMessage`.

## Deployment

1. Provision PostgreSQL and copy the connection string.
2. Set all environment variables in the host dashboard (never commit `.env`).
3. Build with `npm run build`; release step `npx prisma migrate deploy` then `npm run db:seed` once.
4. Point your domain at the deployment and set `NEXT_PUBLIC_SITE_URL`.
5. Submit `/sitemap.xml` in Google Search Console and Bing Webmaster Tools; add the AdSense publisher ID only after approval.

Backups: enable daily automated PostgreSQL snapshots and test a restore before launch.

## Notes and limitations

- Analytics dashboards show real records only — with no database or no traffic they display empty states, never fabricated numbers.
- Google Search Console reporting requires an authorised service account; without it the dashboard shows setup instructions.
- AdSense earnings are never invented — reporting appears only when authorised API access is configured.
- Rate limiting is in-memory per server instance; use a shared store for multi-region deployments.
- Legal pages are drafts for legal review and make no compliance claims.
- Admin-created tools with brand-new slugs are not published until a matching implementation exists in the code registry.
