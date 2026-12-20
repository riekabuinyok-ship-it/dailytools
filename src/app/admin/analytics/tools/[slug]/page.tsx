import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { TOOLS } from "@/data/tools";
import { getPrisma } from "@/lib/prisma";
import { getToolDetail, getToolStats } from "@/lib/analytics-server";
import { DailyTrafficChart, DistributionPie, SourceBarChart } from "@/components/analytics-charts";

export const dynamic = "force-dynamic";

export default async function ToolAnalyticsPage({ params, searchParams }: { params: { slug: string }; searchParams: { range?: string } }) {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  const tool = TOOLS.find(t => t.slug === params.slug);
  if (!tool) notFound();
  const days = Number(searchParams.range ?? 30) || 30;
  const to = new Date();
  const from = new Date(to.getTime() - days * 86400000);
  const range = { from, to };

  const detail = getPrisma() ? await getToolDetail(params.slug, range) : null;
  const all = getPrisma() ? await getToolStats(range) : null;
  const totals = detail?.totals ?? { views: 0, sessions: 0, uses: 0, copies: 0, shares: 0 };
  const usageRate = totals.views ? Math.round((totals.uses / totals.views) * 100) : 0;

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md font-body text-body-sm text-on-surface-variant">
        <Link href="/admin/analytics" className="hover:text-primary">Analytics</Link> / <span className="text-on-surface">{tool.name}</span>
      </nav>
      <span className="font-mono text-label-sm uppercase text-primary">Tool analytics</span>
      <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">{tool.name}</h1>
      <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">Last {days} days · <Link href={`/${tool.category}/${tool.slug}`} className="text-primary underline">open the tool</Link></p>

      {!detail && (
        <div className="mt-gutter-xl rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
          <p className="font-body text-body-md text-on-surface-variant">Analytics database not configured — no statistics are shown until real records exist.</p>
        </div>
      )}

      <div className="mt-gutter-xl grid grid-cols-2 gap-gutter-md lg:grid-cols-5">
        {[["Views", totals.views], ["Unique sessions", totals.sessions], ["Successful uses", totals.uses], ["Copies", totals.copies], ["Shares", totals.shares]].map(([label, value]) => (
          <div key={String(label)} className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
            <p className="font-mono text-label-sm uppercase text-on-surface-variant">{label}</p>
            <p className="mt-1 font-headline text-headline-md tabular-nums text-on-surface">{Number(value).toLocaleString()}</p>
          </div>
        ))}
      </div>
      <p className="mt-gutter-sm font-body text-body-sm text-on-surface-variant">Usage rate: <strong>{usageRate}%</strong> of views resulted in a successful use.</p>

      <section className="mt-section-md">
        <h2 className="font-headline text-headline-md text-on-surface">Daily usage trend</h2>
        <div className="mt-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
          <DailyTrafficChart data={(detail?.daily ?? []).map(d => ({ day: new Date(d.day).toISOString().slice(0, 10), visitors: 0, pageViews: d.views, toolUses: d.uses }))} />
        </div>
      </section>

      <div className="mt-section-md grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
        <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
          <h2 className="font-headline text-title-lg text-on-surface">Traffic sources</h2>
          <SourceBarChart data={(detail?.sources ?? []).map(s => ({ source: `${s.source}${s.medium && s.medium !== "(none)" ? ` / ${s.medium}` : ""}`, sessions: s.sessions }))} />
        </section>
        <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
          <h2 className="font-headline text-title-lg text-on-surface">Visitor devices</h2>
          <DistributionPie data={(detail?.devices ?? []).map(d => ({ name: d.deviceType, sessions: d.sessions }))} />
        </section>
      </div>

      <section className="mt-section-md">
        <h2 className="font-headline text-headline-md text-on-surface">Comparison with other tools</h2>
        <div className="mt-gutter-md overflow-x-auto rounded border border-outline-variant bg-surface-container-lowest">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-outline-variant"><tr>{["Tool", "Views", "Uses", "Sessions"].map(h => <th key={h} className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">{h}</th>)}</tr></thead>
            <tbody className="divide-y divide-outline-variant">
              {(all ?? []).slice(0, 12).map(r => (
                <tr key={r.slug} className={r.slug === params.slug ? "bg-secondary-container" : ""}>
                  <td className="px-3 py-2 font-body text-body-sm"><Link href={`/admin/analytics/tools/${r.slug}`} className="text-primary hover:underline">{r.name}</Link></td>
                  <td className="px-3 py-2 font-mono tabular-nums">{r.views}</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{r.uses}</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{r.sessions}</td>
                </tr>
              ))}
              {!all?.length && <tr><td colSpan={4} className="px-3 py-6 text-center font-body text-body-sm text-on-surface-variant">No tool activity recorded yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
