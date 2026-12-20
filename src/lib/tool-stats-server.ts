import { getPrisma } from "./prisma";
import { emptyStatistics, type ToolStatistics } from "./tool-stats";

/** UTC day boundary — all daily/monthly counters use UTC so they are consistent worldwide. */
export function utcDayStart(d: Date = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
export function utcMonthStart(d: Date = new Date()): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

function bucket(): { uses: number; metrics: Record<string, number> } {
  return { uses: 0, metrics: {} };
}

/**
 * Atomically increments the lifetime and daily counters for one successful activity.
 * Every counter is incremented with a single SQL UPDATE … SET total = total + n inside one
 * transaction, so concurrent visitors can never overwrite each other's increments.
 */
export async function recordToolActivity(slug: string, metrics: Record<string, number>): Promise<boolean> {
  const prisma = getPrisma();
  if (!prisma) return false;
  const entries = Object.entries(metrics).filter(([, amount]) => Number.isFinite(amount) && amount > 0);
  if (!entries.length) return false;
  const day = utcDayStart();

  // A concurrent first-time insert can lose the unique-constraint race; one retry covers it.
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      await prisma.$transaction([
        ...entries.map(([metric, amount]) => prisma.toolStatCounter.upsert({
          where: { toolSlug_metric: { toolSlug: slug, metric } },
          create: { toolSlug: slug, metric, total: amount },
          update: { total: { increment: amount } },
        })),
        ...entries.map(([metric, amount]) => prisma.toolStatDaily.upsert({
          where: { toolSlug_metric_date: { toolSlug: slug, metric, date: day } },
          create: { toolSlug: slug, metric, date: day, total: amount },
          update: { total: { increment: amount } },
        })),
      ]);
      return true;
    } catch { /* retry */ }
  }
  return false;
}

/** Public aggregates only — no visitor identifiers, event rows or admin data. */
export async function getToolStatistics(slug: string, name: string): Promise<ToolStatistics> {  const prisma = getPrisma();
  const stats = emptyStatistics(slug, name);
  if (!prisma) return stats;
  try {
    const monthStart = utcMonthStart();
    const day = utcDayStart();
    const [counters, dailies] = await Promise.all([
      prisma.toolStatCounter.findMany({ where: { toolSlug: slug } }),
      prisma.toolStatDaily.findMany({ where: { toolSlug: slug, date: { gte: monthStart } } }),
    ]);

    let latest = 0;
    for (const row of counters) {
      if (row.metric === "uses") stats.lifetime.uses = row.total;
      else stats.lifetime.metrics[row.metric] = row.total;
      latest = Math.max(latest, row.updatedAt.getTime());
    }
    for (const row of dailies) {
      const isToday = row.date.getTime() === day.getTime();
      const targets = isToday ? [stats.today, stats.month] : [stats.month];
      for (const target of targets) {
        if (row.metric === "uses") target.uses += row.total;
        else target.metrics[row.metric] = (target.metrics[row.metric] ?? 0) + row.total;
      }
    }
    stats.updatedAt = new Date(latest || Date.now()).toISOString();
    return stats;
  } catch {
    return stats;
  }
}

/* ---------- Short-lived read cache (protects PostgreSQL from bursts of identical reads) ---------- */
const CACHE_TTL_MS = 5_000;
const cache = new Map<string, { at: number; value: ToolStatistics }>();

export async function getCachedToolStatistics(slug: string, name: string): Promise<ToolStatistics> {
  const now = Date.now();
  const hit = cache.get(slug);
  if (hit && now - hit.at < CACHE_TTL_MS) return hit.value;
  const value = await getToolStatistics(slug, name);
  if (cache.size > 200) cache.clear();
  cache.set(slug, { at: now, value });
  return value;
}

/** Called after a successful activity so the next public read reflects it immediately. */
export function invalidateToolStatistics(slug: string): void {
  cache.delete(slug);
}

export interface AdminToolStatistics {
  slug: string;
  lifetime: { uses: number; metrics: Record<string, number> };
  today: { uses: number; metrics: Record<string, number> };
  month: { uses: number; metrics: Record<string, number> };
  lastActivityAt: string | null;
}

/** Admin view: lifetime / today / month counters for every tool that has recorded activity. */
export async function getAllToolStatistics(): Promise<AdminToolStatistics[]> {
  const prisma = getPrisma();
  if (!prisma) return [];
  const monthStart = utcMonthStart();
  const day = utcDayStart();
  const [counters, dailies] = await Promise.all([
    prisma.toolStatCounter.findMany(),
    prisma.toolStatDaily.findMany({ where: { date: { gte: monthStart } } }),
  ]);
  const map = new Map<string, AdminToolStatistics>();
  const ensure = (slug: string) => {
    let row = map.get(slug);
    if (!row) { row = { slug, lifetime: bucket(), today: bucket(), month: bucket(), lastActivityAt: null }; map.set(slug, row); }
    return row;
  };
  for (const row of counters) {
    const target = ensure(row.toolSlug);
    if (row.metric === "uses") target.lifetime.uses = row.total;
    else target.lifetime.metrics[row.metric] = row.total;
    if (!target.lastActivityAt || row.updatedAt.toISOString() > target.lastActivityAt) target.lastActivityAt = row.updatedAt.toISOString();
  }
  for (const row of dailies) {
    const target = ensure(row.toolSlug);
    const isToday = row.date.getTime() === day.getTime();
    const targets = isToday ? [target.today, target.month] : [target.month];
    for (const t of targets) {
      if (row.metric === "uses") t.uses += row.total;
      else t.metrics[row.metric] = (t.metrics[row.metric] ?? 0) + row.total;
    }
  }
  return [...map.values()];
}

/** Historical daily trend of successful activities (all tools, or one tool). */
export async function getActivityTrend(days = 30, slug?: string): Promise<{ day: string; uses: number }[]> {
  const prisma = getPrisma();
  if (!prisma) return [];
  const from = utcDayStart(new Date(Date.now() - (days - 1) * 86_400_000));
  const rows = await prisma.toolStatDaily.findMany({
    where: { metric: "uses", date: { gte: from }, ...(slug ? { toolSlug: slug } : {}) },
    orderBy: { date: "asc" },
  });
  const byDay = new Map<string, number>();
  for (let i = 0; i < days; i++) byDay.set(new Date(from.getTime() + i * 86_400_000).toISOString().slice(0, 10), 0);
  for (const row of rows) {
    const key = row.date.toISOString().slice(0, 10);
    byDay.set(key, (byDay.get(key) ?? 0) + row.total);
  }
  return [...byDay.entries()].map(([day, uses]) => ({ day, uses }));
}
