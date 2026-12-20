import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { TOOLS } from "@/data/tools";
import { getActivityTrend, getAllToolStatistics } from "@/lib/tool-stats-server";
import { formatStatValue, getToolStatSpec } from "@/lib/tool-stats";
import { ActivityTrendChart } from "@/components/analytics-charts";

export const dynamic = "force-dynamic";

const METRIC_LABELS: Record<string, string> = {
  results: "Items produced",
  participants: "Participants assigned",
  wordsCounted: "Words counted",
  durationSeconds: "Activity time",
};

function metricLabel(key: string): string {
  return METRIC_LABELS[key] ?? key;
}

function metricValue(key: string, value: number): string {
  return key === "durationSeconds" ? formatStatValue(value, "hours") : formatStatValue(value);
}

export default async function AdminStatisticsPage() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  const db = Boolean(getPrisma());

  const [rows, trend] = db ? await Promise.all([getAllToolStatistics(), getActivityTrend(30)]) : [[], []];
  const bySlug = new Map(rows.map(r => [r.slug, r]));

  const totals = rows.reduce((acc, r) => {
    acc.lifetime += r.lifetime.uses; acc.today += r.today.uses; acc.month += r.month.uses;
    return acc;
  }, { lifetime: 0, today: 0, month: 0 });
  const totalSeconds = rows.reduce((sum, r) => sum + (r.lifetime.metrics.durationSeconds ?? 0), 0);

  const tools = TOOLS.map(t => ({ tool: t, stats: bySlug.get(t.slug) ?? null, spec: getToolStatSpec(t.slug) }));

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-label-sm uppercase text-primary">Usage statistics</span>
          <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Public tool counters</h1>
          <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">
            Genuine successful activities only — page views are never counted. Counters are the same values published on each public tool page.
          </p>
        </div>
        <Link href="/admin" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface hover:border-primary hover:text-primary">Back to dashboard</Link>
      </div>

      {!db && (
        <div className="mt-gutter-xl rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
          <h2 className="font-headline text-title-lg text-on-surface">Database not configured</h2>
          <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">Set <code>DATABASE_URL</code> and run <code>npx prisma db push</code>. No statistics are shown until real activity has been recorded.</p>
        </div>
      )}

      {db && (
        <>
          <div className="mt-gutter-xl grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
            {[
              { label: "Lifetime activities", value: formatStatValue(totals.lifetime) },
              { label: "This month", value: formatStatValue(totals.month) },
              { label: "Today", value: formatStatValue(totals.today) },
              { label: "Measured activity time", value: formatStatValue(totalSeconds, "hours") },
            ].map(c => (
              <div key={c.label} className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
                <p className="font-mono text-label-sm uppercase text-on-surface-variant">{c.label}</p>
                <p className="mt-1 font-headline text-headline-md tabular-nums text-on-surface">{c.value}</p>
              </div>
            ))}
          </div>

          <section className="mt-section-md">
            <h2 className="font-headline text-headline-md text-on-surface">Historical trend — last 30 days</h2>
            <div className="mt-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <ActivityTrendChart data={trend} />
            </div>
          </section>

          <section className="mt-section-md">
            <h2 className="font-headline text-headline-md text-on-surface">Per-tool usage</h2>
            <div className="mt-gutter-md overflow-x-auto rounded border border-outline-variant bg-surface-container-lowest">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-outline-variant">
                  <tr>
                    {["Tool", "Lifetime", "Today", "This month", "Additional counters", "Last activity"].map(h => (
                      <th key={h} className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {tools.map(({ tool, stats }) => (
                    <tr key={tool.slug}>
                      <td className="px-3 py-2 font-body text-body-sm">
                        <Link href={`/${tool.category}/${tool.slug}`} className="text-on-surface hover:text-primary hover:underline">{tool.name}</Link>
                        <span className="block font-mono text-label-sm text-on-surface-variant">{tool.slug}</span>
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums">{formatStatValue(stats?.lifetime.uses ?? 0)}</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{formatStatValue(stats?.today.uses ?? 0)}</td>
                      <td className="px-3 py-2 font-mono tabular-nums">{formatStatValue(stats?.month.uses ?? 0)}</td>
                      <td className="px-3 py-2 font-body text-body-sm text-on-surface-variant">
                        {stats && Object.keys(stats.lifetime.metrics).length
                          ? Object.entries(stats.lifetime.metrics).map(([key, value]) => (
                            <span key={key} className="mr-3 inline-block font-mono text-label-sm">
                              {metricLabel(key)}: <span className="tabular-nums text-on-surface">{metricValue(key, value)}</span>
                            </span>
                          ))
                          : "—"}
                      </td>
                      <td className="px-3 py-2 font-mono text-label-sm text-on-surface-variant">
                        {stats?.lastActivityAt ? new Date(stats.lastActivityAt).toISOString().replace("T", " ").slice(0, 16) + " UTC" : "No activity yet"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
