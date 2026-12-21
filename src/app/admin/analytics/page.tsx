import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { countryName, getCountries, getDailySeries, getDevices, getNewVsReturning, getOverview, getSearchAnalytics, getSources, getToolStats, type Range } from "@/lib/analytics-server";
import { isGscConfigured, getSearchAnalytics as gscQuery } from "@/lib/gsc";
import { DailyTrafficChart, DistributionPie, SearchPerformanceChart, SourceBarChart, ToolUsageChart } from "@/components/analytics-charts";
import { LiveActivityPanel, ToolsTable } from "@/components/analytics-tables";
import { Icon } from "@/components/icon";

export const dynamic = "force-dynamic";

const RANGES = [
  { id: "today", label: "Today" }, { id: "yesterday", label: "Yesterday" }, { id: "7d", label: "Last 7 days" },
  { id: "30d", label: "Last 30 days" }, { id: "90d", label: "Last 90 days" }, { id: "year", label: "This year" }, { id: "custom", label: "Custom" },
] as const;

function resolveRange(id: string, from?: string, to?: string): { range: Range; prev: Range; label: string } {
  const now = new Date();
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  let start: Date, end: Date, label = "Last 30 days";
  switch (id) {
    case "today": start = startOfDay(now); end = new Date(start.getTime() + 86400000); label = "Today"; break;
    case "yesterday": start = new Date(startOfDay(now).getTime() - 86400000); end = startOfDay(now); label = "Yesterday"; break;
    case "7d": start = new Date(startOfDay(now).getTime() - 6 * 86400000); end = new Date(startOfDay(now).getTime() + 86400000); label = "Last 7 days"; break;
    case "90d": start = new Date(startOfDay(now).getTime() - 89 * 86400000); end = new Date(startOfDay(now).getTime() + 86400000); label = "Last 90 days"; break;
    case "year": start = new Date(now.getFullYear(), 0, 1); end = new Date(startOfDay(now).getTime() + 86400000); label = "This year"; break;
    case "custom": {
      const f = from ? new Date(from) : new Date(now.getTime() - 30 * 86400000);
      const t = to ? new Date(to) : now;
      start = isNaN(f.getTime()) ? new Date(now.getTime() - 30 * 86400000) : f;
      end = isNaN(t.getTime()) ? now : new Date(t.getTime() + 86400000);
      label = `${start.toISOString().slice(0, 10)} → ${new Date(end.getTime() - 86400000).toISOString().slice(0, 10)}`;
      break;
    }
    default: start = new Date(startOfDay(now).getTime() - 29 * 86400000); end = new Date(startOfDay(now).getTime() + 86400000);
  }
  const span = end.getTime() - start.getTime();
  return { range: { from: start, to: end }, prev: { from: new Date(start.getTime() - span), to: start }, label };
}

function delta(cur: number, prev: number): string {
  if (!prev) return cur ? "+100%" : "0%";
  const pct = Math.round(((cur - prev) / prev) * 100);
  return `${pct > 0 ? "+" : ""}${pct}%`;
}

export default async function AdminAnalyticsPage({ searchParams }: { searchParams: { range?: string; from?: string; to?: string } }) {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  const rangeId = searchParams.range ?? "30d";
  const { range, prev, label } = resolveRange(rangeId, searchParams.from, searchParams.to);
  const db = Boolean(getPrisma());

  const [overview, daily, tools, countries, devices, sources, newReturning, searches, gscReady] = db
    ? await Promise.all([
        getOverview(range, prev), getDailySeries(range), getToolStats(range), getCountries(range),
        getDevices(range), getSources(range), getNewVsReturning(range), getSearchAnalytics(range), isGscConfigured(),
      ])
    : [null, null, null, null, null, null, null, null, false];

  let gsc: { queries: Awaited<ReturnType<typeof gscQuery>>; pages: Awaited<ReturnType<typeof gscQuery>>; daily: Awaited<ReturnType<typeof gscQuery>>; error?: string } | null = null;
  if (gscReady) {
    try {
      const startDate = range.from.toISOString().slice(0, 10);
      const endDate = new Date(range.to.getTime() - 86400000).toISOString().slice(0, 10);
      const [queries, pages, daily] = await Promise.all([
        gscQuery({ startDate, endDate, dimensions: ["query"], rowLimit: 20 }),
        gscQuery({ startDate, endDate, dimensions: ["page"], rowLimit: 20 }),
        gscQuery({ startDate, endDate, dimensions: ["date"], rowLimit: 400 }),
      ]);
      gsc = { queries, pages, daily };
    } catch (e: any) { gsc = { queries: null, pages: null, daily: null, error: e?.message ?? "Search Console request failed." }; }
  }

  // Totals come from the daily rows so the figures match the whole period, not just the top queries.
  const gscTotals = (() => {
    const rows = gsc?.daily ?? [];
    if (!rows.length) return null;
    const clicks = rows.reduce((n, r) => n + r.clicks, 0);
    const impressions = rows.reduce((n, r) => n + r.impressions, 0);
    const weightedPosition = rows.reduce((n, r) => n + r.position * r.impressions, 0);
    return { clicks, impressions, ctr: impressions ? clicks / impressions : 0, position: impressions ? weightedPosition / impressions : 0 };
  })();

  const cards = overview ? [
    { label: "Page views", value: overview.current.pageViews, prev: overview.previous.pageViews },
    { label: "Sessions", value: overview.current.sessions, prev: overview.previous.sessions },
    { label: "Unique visitors", value: overview.current.visitors, prev: overview.previous.visitors },
    { label: "Tool uses", value: overview.current.toolUses, prev: overview.previous.toolUses },
    { label: "Searches", value: overview.current.searches, prev: overview.previous.searches },
    { label: "Shares", value: overview.current.shares, prev: overview.previous.shares },
    { label: "Search engine sessions", value: overview.current.organicSessions, prev: overview.previous.organicSessions },
  ] : [];

  const exportBase = `/api/admin/analytics/export?from=${range.from.toISOString()}&to=${range.to.toISOString()}`;

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-label-sm uppercase text-primary">Analytics</span>
          <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Traffic &amp; tool usage</h1>
          <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">{label} · compared with the previous equivalent period</p>
        </div>
        <Link href="/admin" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface hover:border-primary hover:text-primary">Back to dashboard</Link>
      </div>

      {/* Date filters */}
      <div className="mt-gutter-lg flex flex-wrap items-center gap-gutter-xs">
        {RANGES.map(r => (
          <Link key={r.id} href={`/admin/analytics?range=${r.id}`} className={`rounded-sm border px-3 py-1.5 font-body text-label-lg transition-colors duration-state-change ${rangeId === r.id ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary"}`}>{r.label}</Link>
        ))}
        <form method="get" action="/admin/analytics" className="flex flex-wrap items-center gap-gutter-xs">
          <input type="hidden" name="range" value="custom" />
          <input type="date" name="from" defaultValue={searchParams.from} aria-label="From date" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-2 py-1.5 font-mono text-mono-md" />
          <input type="date" name="to" defaultValue={searchParams.to} aria-label="To date" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-2 py-1.5 font-mono text-mono-md" />
          <button type="submit" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-3 py-1.5 font-body text-label-lg hover:border-primary">Apply</button>
        </form>
      </div>

      {!db && (
        <div className="mt-gutter-xl rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
          <h2 className="font-headline text-title-lg text-on-surface">Analytics database not configured</h2>
          <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">Set <code>DATABASE_URL</code>, run <code>npx prisma migrate deploy</code>, then reload. No statistics are shown until real records exist — DailyTools never displays fabricated data.</p>
        </div>
      )}

      {db && overview && (
        <>
          <div className="mt-gutter-xl grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
            {cards.map(c => (
              <div key={c.label} className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
                <p className="font-mono text-label-sm uppercase text-on-surface-variant">{c.label}</p>
                <p className="mt-1 font-headline text-headline-md tabular-nums text-on-surface">{c.value.toLocaleString()}</p>
                <p className="mt-1 font-mono text-label-sm text-on-surface-variant">{delta(c.value, c.prev)} vs previous period</p>
              </div>
            ))}
            <div className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <p className="font-mono text-label-sm uppercase text-on-surface-variant">Returning visitors</p>
              <p className="mt-1 font-headline text-headline-md tabular-nums text-on-surface">{overview.returningVisitors.toLocaleString()}</p>
              <p className="mt-1 font-mono text-label-sm text-on-surface-variant">avg engagement {overview.avgEngagementSeconds}s</p>
            </div>
          </div>

          <section className="mt-section-md">
            <h2 className="font-headline text-headline-md text-on-surface">Daily traffic</h2>
            <div className="mt-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <DailyTrafficChart data={(daily ?? []).map(d => ({ day: new Date(d.day).toISOString().slice(0, 10), visitors: d.visitors, pageViews: d.pageViews, toolUses: d.toolUses }))} />
            </div>
          </section>

          <div className="mt-section-md grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Most used tools</h2>
              <ToolUsageChart data={(tools ?? []).slice(0, 8).map(t => ({ name: t.name, uses: t.uses, views: t.views }))} />
            </section>
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Traffic sources</h2>
              <SourceBarChart data={(sources ?? []).slice(0, 8).map(s => ({ source: `${s.source}${s.medium && s.medium !== "(none)" ? ` / ${s.medium}` : ""}`, sessions: s.sessions }))} />
            </section>
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Devices</h2>
              <DistributionPie data={(devices?.devices ?? []).map(d => ({ name: d.deviceType, sessions: d.sessions }))} />
            </section>
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">New vs returning</h2>
              <DistributionPie data={(newReturning ?? []).map(r => ({ name: r.type, sessions: r.sessions }))} />
            </section>
          </div>

          <div className="mt-section-md grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Browsers</h2>
              <ul className="mt-gutter-sm divide-y divide-outline-variant">
                {(devices?.browsers ?? []).map(b => <li key={b.browserFamily} className="flex justify-between py-2 font-body text-body-sm"><span>{b.browserFamily}</span><span className="font-mono tabular-nums">{b.sessions}</span></li>)}
                {!devices?.browsers?.length && <li className="py-2 font-body text-body-sm text-on-surface-variant">No data yet.</li>}
              </ul>
            </section>
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Operating systems</h2>
              <ul className="mt-gutter-sm divide-y divide-outline-variant">
                {(devices?.os ?? []).map(o => <li key={o.osFamily} className="flex justify-between py-2 font-body text-body-sm"><span>{o.osFamily}</span><span className="font-mono tabular-nums">{o.sessions}</span></li>)}
                {!devices?.os?.length && <li className="py-2 font-body text-body-sm text-on-surface-variant">No data yet.</li>}
              </ul>
            </section>
          </div>

          <section className="mt-section-md">
            <h2 className="font-headline text-headline-md text-on-surface">Visitors by country</h2>
            <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Country codes come from the CDN edge header only — never inferred from language or time zone.</p>
            <div className="mt-gutter-md overflow-x-auto rounded border border-outline-variant bg-surface-container-lowest">
              <table className="w-full border-collapse text-left">
                <thead className="border-b border-outline-variant"><tr><th className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">Country</th><th className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">Sessions</th></tr></thead>
                <tbody className="divide-y divide-outline-variant">
                  {(countries ?? []).map(c => <tr key={c.countryCode}><td className="px-3 py-2 font-body text-body-sm">{countryName(c.countryCode)} <span className="font-mono text-label-sm text-on-surface-variant">{c.countryCode}</span></td><td className="px-3 py-2 font-mono tabular-nums">{c.sessions}</td></tr>)}
                  {!countries?.length && <tr><td colSpan={2} className="px-3 py-6 text-center font-body text-body-sm text-on-surface-variant">No country data yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-section-md">
            <h2 className="font-headline text-headline-md text-on-surface">Most popular tools</h2>
            <div className="mt-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <ToolsTable rows={tools ?? []} />
            </div>
          </section>

          <div className="mt-section-md grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Live activity</h2>
              <div className="mt-gutter-sm"><LiveActivityPanel /></div>
            </section>
            <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
              <h2 className="font-headline text-title-lg text-on-surface">Website search</h2>
              <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Terms entered into DailyTools (sanitised and truncated; no personal data).</p>
              <ul className="mt-gutter-sm divide-y divide-outline-variant">
                {(searches ?? []).slice(0, 15).map(s => (
                  <li key={s.term} className="flex flex-wrap items-center justify-between gap-2 py-2 font-body text-body-sm">
                    <span className="text-on-surface">{s.term}</span>
                    <span className="font-mono text-label-sm text-on-surface-variant">{s.searches} searches · {s.clicks} clicks · {s.zeroResults} no-results</span>
                  </li>
                ))}
                {!searches?.length && <li className="py-2 font-body text-body-sm text-on-surface-variant">No searches recorded yet.</li>}
              </ul>
            </section>
          </div>

          <section className="mt-section-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
            <h2 className="font-headline text-title-lg text-on-surface">Google search performance</h2>
            {!gscReady && (
              <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
                Google Search Console is not connected, so no search data is shown. Connect your Google account in{" "}
                <Link href="/admin/settings" className="text-primary underline">Admin settings</Link> to see impressions, clicks, CTR and average position. Google Analytics alone does not provide organic search queries.
              </p>
            )}
            {gsc?.error && (
              <p role="alert" className="mt-gutter-xs font-body text-body-sm text-error">
                {gsc.error}{" "}
                <Link href="/admin/settings" className="text-primary underline">Open integration settings</Link>
              </p>
            )}
            {gsc && !gsc.error && gscTotals && (
              <div className="mt-gutter-md grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
                {[
                  { label: "Total clicks", value: gscTotals.clicks.toLocaleString() },
                  { label: "Total impressions", value: gscTotals.impressions.toLocaleString() },
                  { label: "Average CTR", value: `${(gscTotals.ctr * 100).toFixed(1)}%` },
                  { label: "Average position", value: gscTotals.position.toFixed(1) },
                ].map(c => (
                  <div key={c.label} className="rounded border border-outline-variant bg-surface-container-low p-gutter-md">
                    <p className="font-mono text-label-sm uppercase text-on-surface-variant">{c.label}</p>
                    <p className="mt-1 font-headline text-headline-md tabular-nums text-on-surface">{c.value}</p>
                  </div>
                ))}
              </div>
            )}
            {gsc && !gsc.error && !gscTotals && (
              <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
                Google Search Console is connected, but it has no data for {label}. Nothing is shown until Google reports real figures.
              </p>
            )}
            {gsc && !gsc.error && gscTotals && (
              <div className="mt-gutter-md">
                <h3 className="font-headline text-title-md text-on-surface">Performance over time</h3>
                <div className="mt-gutter-sm">
                  <SearchPerformanceChart data={(gsc.daily ?? []).map(r => ({ day: r.keys[0], clicks: r.clicks, impressions: r.impressions }))} />
                </div>
              </div>
            )}
            {gsc?.queries && gsc.queries.length > 0 && (
              <div className="mt-gutter-md overflow-x-auto">
                <h3 className="font-headline text-title-md text-on-surface">Search queries</h3>
                <table className="mt-gutter-sm w-full border-collapse text-left">
                  <thead className="border-b border-outline-variant"><tr>{["Query", "Clicks", "Impressions", "CTR", "Position"].map(h => <th key={h} className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">{h}</th>)}</tr></thead>
                  <tbody className="divide-y divide-outline-variant">
                    {gsc.queries.map(r => (
                      <tr key={r.keys[0]}>
                        <td className="px-3 py-2 font-body text-body-sm">{r.keys[0]}</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{r.clicks}</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{r.impressions}</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{(r.ctr * 100).toFixed(1)}%</td>
                        <td className="px-3 py-2 font-mono tabular-nums">{r.position.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-gutter-sm font-body text-body-sm text-on-surface-variant">Source: Google Search Console API · {label}</p>
              </div>
            )}
          </section>

          <section className="mt-section-md">
            <h2 className="font-headline text-headline-md text-on-surface">Export reports (CSV)</h2>
            <div className="mt-gutter-md flex flex-wrap gap-gutter-sm">
              {[["visitors", "Visitor report"], ["tools", "Tool usage"], ["countries", "Countries"], ["sources", "Traffic sources"], ["devices", "Devices"], ["daily", "Daily summaries"]].map(([type, label2]) => (
                <a key={type} href={`${exportBase}&type=${type}`} className="inline-flex items-center gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface hover:border-primary hover:text-primary">
                  <Icon name="download" className="text-[16px]" /> {label2}
                </a>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
