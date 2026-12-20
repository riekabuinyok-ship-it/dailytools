import { Prisma } from "@prisma/client";
import { getPrisma } from "./prisma";

/* ---------- Request parsing helpers (no raw IP storage) ---------- */

export function deviceTypeFromUA(ua: string): string {
  const u = ua.toLowerCase();
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/.test(u)) return "tablet";
  if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(u)) return "mobile";
  return "desktop";
}
export function browserFromUA(ua: string): string {
  const u = ua.toLowerCase();
  if (u.includes("edg/") || u.includes("edge/")) return "Edge";
  if (u.includes("opr/") || u.includes("opera")) return "Opera";
  if (u.includes("samsungbrowser")) return "Samsung Internet";
  if (u.includes("firefox/")) return "Firefox";
  if (u.includes("chrome/") && !u.includes("edg/")) return "Chrome";
  if (u.includes("safari/") && !u.includes("chrome/")) return "Safari";
  return "Other";
}
export function osFromUA(ua: string): string {
  const u = ua.toLowerCase();
  if (u.includes("windows")) return "Windows";
  if (u.includes("android")) return "Android";
  if (u.includes("iphone") || u.includes("ipad") || u.includes("ipod")) return "iOS";
  if (u.includes("mac os x") || u.includes("macintosh")) return "macOS";
  if (u.includes("cros")) return "ChromeOS";
  if (u.includes("linux")) return "Linux";
  return "Other";
}
/** Country code from a CDN edge header only — never inferred from language or time zone. */
export function countryFromHeaders(h: Headers): string {
  const code = h.get("x-vercel-ip-country") ?? h.get("cf-ipcountry") ?? h.get("x-country-code") ?? "";
  return /^[A-Z]{2}$/.test(code.toUpperCase()) ? code.toUpperCase() : "";
}
export function referrerDomain(referrer: string): string {
  if (!referrer) return "";
  try { return new URL(referrer).hostname.replace(/^www\./, "").toLowerCase(); } catch { return ""; }
}
const SEARCH_ENGINES = ["google.", "bing.com", "duckduckgo.com", "search.yahoo.com", "yandex.", "baidu.com", "ecosia.org", "startpage.com"];
export function classifySource(referrer: string, utm: { source?: string; medium?: string; campaign?: string }): { source: string; medium: string; campaign: string; domain: string } {
  const domain = referrerDomain(referrer);
  if (utm.source) return { source: utm.source.toLowerCase().slice(0, 80), medium: (utm.medium ?? "campaign").toLowerCase().slice(0, 40), campaign: (utm.campaign ?? "").slice(0, 80), domain };
  if (domain && SEARCH_ENGINES.some(s => domain.includes(s))) return { source: domain, medium: "organic", campaign: "", domain };
  if (domain) return { source: domain, medium: "referral", campaign: "", domain };
  return { source: "(direct)", medium: "(none)", campaign: "", domain: "" };
}

/* ---------- Dashboard queries (PostgreSQL, real records only) ---------- */

export interface Range { from: Date; to: Date }

export async function getOverview(range: Range, prev: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  const q = (r: Range) => Prisma.sql`
    SELECT
      COUNT(*) FILTER (WHERE "eventType" = 'page_view')::int AS "pageViews",
      COUNT(*) FILTER (WHERE "eventType" = 'tool_use')::int AS "toolUses",
      COUNT(DISTINCT "sessionId")::int AS "sessions",
      COUNT(DISTINCT "anonymousVisitorId")::int AS "visitors",
      COUNT(*) FILTER (WHERE "eventType" = 'search_performed')::int AS "searches",
      COUNT(*) FILTER (WHERE "eventType" = 'tool_shared')::int AS "shares",
      COUNT(DISTINCT "sessionId") FILTER (WHERE "medium" = 'organic')::int AS "organicSessions"
    FROM "AnalyticsEvent"
    WHERE "createdAt" >= ${r.from} AND "createdAt" < ${r.to}
  `;
  const [cur] = await prisma.$queryRaw<Record<string, number>[]>(q(range));
  const [previous] = await prisma.$queryRaw<Record<string, number>[]>(q(prev));

  // Returning visitors: anonymous visitors who also had events before the selected range.
  const [returning] = await prisma.$queryRaw<{ count: number }[]>(Prisma.sql`
    SELECT COUNT(DISTINCT e."anonymousVisitorId")::int AS count
    FROM "AnalyticsEvent" e
    WHERE e."createdAt" >= ${range.from} AND e."createdAt" < ${range.to} AND e."anonymousVisitorId" IS NOT NULL
      AND EXISTS (SELECT 1 FROM "AnalyticsEvent" p WHERE p."anonymousVisitorId" = e."anonymousVisitorId" AND p."createdAt" < ${range.from})
  `);
  // Average engagement: mean session duration (last event − first event).
  const [engagement] = await prisma.$queryRaw<{ seconds: number | null }[]>(Prisma.sql`
    SELECT AVG(EXTRACT(EPOCH FROM (s.last - s.first)))::float AS seconds
    FROM (SELECT "sessionId", MIN("createdAt") AS first, MAX("createdAt") AS last
          FROM "AnalyticsEvent" WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to}
          GROUP BY "sessionId") s
  `);
  return { current: cur, previous, returningVisitors: returning?.count ?? 0, avgEngagementSeconds: Math.round(engagement?.seconds ?? 0) };
}

export async function getDailySeries(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  return prisma.$queryRaw<{ day: Date; pageViews: number; toolUses: number; sessions: number; visitors: number }[]>(Prisma.sql`
    SELECT date_trunc('day', "createdAt") AS day,
      COUNT(*) FILTER (WHERE "eventType" = 'page_view')::int AS "pageViews",
      COUNT(*) FILTER (WHERE "eventType" = 'tool_use')::int AS "toolUses",
      COUNT(DISTINCT "sessionId")::int AS sessions,
      COUNT(DISTINCT "anonymousVisitorId")::int AS visitors
    FROM "AnalyticsEvent"
    WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to}
    GROUP BY 1 ORDER BY 1
  `);
}

export async function getToolStats(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  return prisma.$queryRaw<{ slug: string; name: string; category: string; views: number; uses: number; copies: number; shares: number; sessions: number }[]>(Prisma.sql`
    SELECT e."toolSlug" AS slug,
      COALESCE(t.name, e."toolSlug") AS name,
      COALESCE(c.name, '') AS category,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_view')::int AS views,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_use')::int AS uses,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_copy')::int AS copies,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_shared')::int AS shares,
      COUNT(DISTINCT e."sessionId")::int AS sessions
    FROM "AnalyticsEvent" e
    LEFT JOIN "Tool" t ON t.slug = e."toolSlug"
    LEFT JOIN "Category" c ON c.id = t."categoryId"
    WHERE e."createdAt" >= ${range.from} AND e."createdAt" < ${range.to} AND e."toolSlug" <> ''
    GROUP BY 1, 2, 3 ORDER BY views DESC
  `);
}

export async function getCountries(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  return prisma.$queryRaw<{ countryCode: string; sessions: number }[]>(Prisma.sql`
    SELECT "countryCode", COUNT(DISTINCT "sessionId")::int AS sessions
    FROM "AnalyticsEvent"
    WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to} AND "countryCode" <> ''
    GROUP BY 1 ORDER BY sessions DESC LIMIT 50
  `);
}

export async function getDevices(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  const [devices, browsers, os] = await Promise.all([
    prisma.$queryRaw<{ deviceType: string; sessions: number }[]>(Prisma.sql`
      SELECT "deviceType", COUNT(DISTINCT "sessionId")::int AS sessions FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to} AND "deviceType" <> '' GROUP BY 1 ORDER BY sessions DESC`),
    prisma.$queryRaw<{ browserFamily: string; sessions: number }[]>(Prisma.sql`
      SELECT "browserFamily", COUNT(DISTINCT "sessionId")::int AS sessions FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to} AND "browserFamily" <> '' GROUP BY 1 ORDER BY sessions DESC LIMIT 10`),
    prisma.$queryRaw<{ osFamily: string; sessions: number }[]>(Prisma.sql`
      SELECT "osFamily", COUNT(DISTINCT "sessionId")::int AS sessions FROM "AnalyticsEvent"
      WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to} AND "osFamily" <> '' GROUP BY 1 ORDER BY sessions DESC LIMIT 10`),
  ]);
  return { devices, browsers, os };
}

export async function getSources(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  return prisma.$queryRaw<{ source: string; medium: string; campaign: string; sessions: number }[]>(Prisma.sql`
    SELECT "source", "medium", "campaign", COUNT(DISTINCT "sessionId")::int AS sessions
    FROM "AnalyticsEvent"
    WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to}
    GROUP BY 1, 2, 3 ORDER BY sessions DESC LIMIT 50
  `);
}

export async function getNewVsReturning(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  return prisma.$queryRaw<{ type: string; sessions: number }[]>(Prisma.sql`
    SELECT CASE WHEN EXISTS (
      SELECT 1 FROM "AnalyticsEvent" p WHERE p."anonymousVisitorId" = e."anonymousVisitorId" AND p."createdAt" < ${range.from}
    ) THEN 'returning' ELSE 'new' END AS type,
    COUNT(DISTINCT e."sessionId")::int AS sessions
    FROM "AnalyticsEvent" e
    WHERE e."createdAt" >= ${range.from} AND e."createdAt" < ${range.to} AND e."anonymousVisitorId" IS NOT NULL
    GROUP BY 1
  `);
}

/** Estimated active sessions: distinct sessions with an event in the last 5 minutes. */
export async function getLiveActivity(windowMinutes = 5, limit = 25) {
  const prisma = getPrisma(); if (!prisma) return null;
  const since = new Date(Date.now() - windowMinutes * 60 * 1000);
  const [active] = await prisma.$queryRaw<{ sessions: number }[]>(Prisma.sql`
    SELECT COUNT(DISTINCT "sessionId")::int AS sessions FROM "AnalyticsEvent" WHERE "createdAt" >= ${since}
  `);
  const recent = await prisma.$queryRaw<{ eventType: string; pagePath: string; toolSlug: string; deviceType: string; countryCode: string; createdAt: Date }[]>(Prisma.sql`
    SELECT "eventType", "pagePath", "toolSlug", "deviceType", "countryCode", "createdAt"
    FROM "AnalyticsEvent" WHERE "createdAt" >= ${since} ORDER BY "createdAt" DESC LIMIT ${limit}
  `);
  return { activeSessions: active?.sessions ?? 0, recent };
}

export async function getSearchAnalytics(range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  return prisma.$queryRaw<{ term: string; searches: number; zeroResults: number; clicks: number }[]>(Prisma.sql`
    SELECT "searchTerm" AS term,
      COUNT(*) FILTER (WHERE "eventType" = 'search_performed')::int AS searches,
      COUNT(*) FILTER (WHERE "eventType" = 'search_performed' AND "resultsCount" = 0)::int AS "zeroResults",
      COUNT(*) FILTER (WHERE "eventType" = 'search_result_click')::int AS clicks
    FROM "AnalyticsEvent"
    WHERE "createdAt" >= ${range.from} AND "createdAt" < ${range.to} AND "searchTerm" IS NOT NULL AND "searchTerm" <> ''
    GROUP BY 1 ORDER BY searches DESC LIMIT 50
  `);
}

export async function getToolDetail(slug: string, range: Range) {
  const prisma = getPrisma(); if (!prisma) return null;
  const [totals] = await prisma.$queryRaw<Record<string, number>[]>(Prisma.sql`
    SELECT COUNT(*) FILTER (WHERE "eventType" = 'tool_view')::int AS views,
      COUNT(DISTINCT "sessionId")::int AS sessions,
      COUNT(*) FILTER (WHERE "eventType" = 'tool_use')::int AS uses,
      COUNT(*) FILTER (WHERE "eventType" = 'tool_copy')::int AS copies,
      COUNT(*) FILTER (WHERE "eventType" = 'tool_shared')::int AS shares
    FROM "AnalyticsEvent" WHERE "toolSlug" = ${slug} AND "createdAt" >= ${range.from} AND "createdAt" < ${range.to}
  `);
  const daily = await prisma.$queryRaw<{ day: Date; views: number; uses: number }[]>(Prisma.sql`
    SELECT date_trunc('day', "createdAt") AS day,
      COUNT(*) FILTER (WHERE "eventType" = 'tool_view')::int AS views,
      COUNT(*) FILTER (WHERE "eventType" = 'tool_use')::int AS uses
    FROM "AnalyticsEvent" WHERE "toolSlug" = ${slug} AND "createdAt" >= ${range.from} AND "createdAt" < ${range.to}
    GROUP BY 1 ORDER BY 1
  `);
  const sources = await prisma.$queryRaw<{ source: string; medium: string; sessions: number }[]>(Prisma.sql`
    SELECT "source", "medium", COUNT(DISTINCT "sessionId")::int AS sessions
    FROM "AnalyticsEvent" WHERE "toolSlug" = ${slug} AND "createdAt" >= ${range.from} AND "createdAt" < ${range.to}
    GROUP BY 1, 2 ORDER BY sessions DESC LIMIT 10
  `);
  const devices = await prisma.$queryRaw<{ deviceType: string; sessions: number }[]>(Prisma.sql`
    SELECT "deviceType", COUNT(DISTINCT "sessionId")::int AS sessions
    FROM "AnalyticsEvent" WHERE "toolSlug" = ${slug} AND "createdAt" >= ${range.from} AND "createdAt" < ${range.to} AND "deviceType" <> ''
    GROUP BY 1 ORDER BY sessions DESC
  `);
  return { totals, daily, sources, devices };
}

/** Materialises daily summaries and applies the retention policy. */
export async function runAggregation(retentionDays = 180) {
  const prisma = getPrisma(); if (!prisma) return null;
  const days = await prisma.$queryRaw<{ day: Date }[]>(Prisma.sql`
    SELECT DISTINCT date_trunc('day', "createdAt") AS day FROM "AnalyticsEvent" WHERE "createdAt" >= now() - interval '90 days'
  `);
  for (const { day } of days) {
    const next = new Date(day.getTime() + 86400000);
    const [s] = await prisma.$queryRaw<Record<string, number>[]>(Prisma.sql`
      SELECT COUNT(*) FILTER (WHERE "eventType" = 'page_view')::int AS pv,
        COUNT(*) FILTER (WHERE "eventType" = 'tool_use')::int AS tu,
        COUNT(DISTINCT "sessionId")::int AS us,
        COUNT(DISTINCT "anonymousVisitorId")::int AS uv,
        COUNT(*) FILTER (WHERE "eventType" = 'search_performed')::int AS ts,
        COUNT(*) FILTER (WHERE "eventType" = 'tool_shared')::int AS sh
      FROM "AnalyticsEvent" WHERE "createdAt" >= ${day} AND "createdAt" < ${next}
    `);
    await prisma.analyticsDailySummary.upsert({
      where: { date: day },
      update: { totalPageViews: s.pv, totalToolUses: s.tu, uniqueSessions: s.us, uniqueVisitors: s.uv, totalSearches: s.ts, totalShares: s.sh },
      create: { date: day, totalPageViews: s.pv, totalToolUses: s.tu, uniqueSessions: s.us, uniqueVisitors: s.uv, totalSearches: s.ts, totalShares: s.sh },
    });
  }
  // Tool summaries
  await prisma.$executeRaw(Prisma.sql`
    INSERT INTO "AnalyticsToolSummary" ("id","date","toolId","totalViews","totalUses","totalCopies","totalShares")
    SELECT md5(random()::text || clock_timestamp()::text), date_trunc('day', e."createdAt"), t.id,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_view')::int,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_use')::int,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_copy')::int,
      COUNT(*) FILTER (WHERE e."eventType" = 'tool_shared')::int
    FROM "AnalyticsEvent" e JOIN "Tool" t ON t.slug = e."toolSlug"
    WHERE e."createdAt" >= now() - interval '90 days' AND e."toolSlug" <> ''
    GROUP BY 2, 3
    ON CONFLICT ("date","toolId") DO UPDATE SET
      "totalViews" = EXCLUDED."totalViews", "totalUses" = EXCLUDED."totalUses",
      "totalCopies" = EXCLUDED."totalCopies", "totalShares" = EXCLUDED."totalShares"
  `);
  // Traffic sources
  await prisma.$executeRaw(Prisma.sql`
    INSERT INTO "AnalyticsTrafficSource" ("id","date","source","medium","campaign","sessions")
    SELECT md5(random()::text || clock_timestamp()::text), date_trunc('day', "createdAt"), "source", "medium", "campaign", COUNT(DISTINCT "sessionId")::int
    FROM "AnalyticsEvent" WHERE "createdAt" >= now() - interval '90 days'
    GROUP BY 2, 3, 4, 5
    ON CONFLICT ("date","source","medium","campaign") DO UPDATE SET "sessions" = EXCLUDED."sessions"
  `);
  // Search queries
  await prisma.$executeRaw(Prisma.sql`
    INSERT INTO "AnalyticsSearchQuery" ("id","date","term","searches","zeroResults","clicks")
    SELECT md5(random()::text || clock_timestamp()::text), date_trunc('day', "createdAt"), "searchTerm",
      COUNT(*) FILTER (WHERE "eventType" = 'search_performed')::int,
      COUNT(*) FILTER (WHERE "eventType" = 'search_performed' AND "resultsCount" = 0)::int,
      COUNT(*) FILTER (WHERE "eventType" = 'search_result_click')::int
    FROM "AnalyticsEvent" WHERE "createdAt" >= now() - interval '90 days' AND "searchTerm" IS NOT NULL AND "searchTerm" <> ''
    GROUP BY 2, 3
    ON CONFLICT ("date","term") DO UPDATE SET "searches" = EXCLUDED."searches", "zeroResults" = EXCLUDED."zeroResults", "clicks" = EXCLUDED."clicks"
  `);
  // Retention: delete raw events older than the configured window.
  const cutoff = new Date(Date.now() - retentionDays * 86400000);
  const deleted = await prisma.analyticsEvent.deleteMany({ where: { createdAt: { lt: cutoff } } });
  return { daysProcessed: days.length, eventsDeleted: deleted.count, retentionDays };
}

export const COUNTRY_NAMES: Record<string, string> = {
  US: "United States", GB: "United Kingdom", IN: "India", CA: "Canada", AU: "Australia", DE: "Germany", FR: "France", ES: "Spain", IT: "Italy",
  NL: "Netherlands", BR: "Brazil", MX: "Mexico", JP: "Japan", KR: "South Korea", CN: "China", RU: "Russia", TR: "Turkey", PL: "Poland", SE: "Sweden",
  NO: "Norway", FI: "Finland", DK: "Denmark", IE: "Ireland", PT: "Portugal", BE: "Belgium", AT: "Austria", CH: "Switzerland", NZ: "New Zealand",
  ZA: "South Africa", NG: "Nigeria", KE: "Kenya", EG: "Egypt", AE: "United Arab Emirates", SA: "Saudi Arabia", IL: "Israel", SG: "Singapore",
  MY: "Malaysia", ID: "Indonesia", TH: "Thailand", VN: "Vietnam", PH: "Philippines", PK: "Pakistan", BD: "Bangladesh", AR: "Argentina", CL: "Chile",
  CO: "Colombia", PE: "Peru", UA: "Ukraine", CZ: "Czechia", RO: "Romania", GR: "Greece", HU: "Hungary",
};
export const countryName = (code: string) => COUNTRY_NAMES[code] ?? code;
