import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getCountries, getDailySeries, getDevices, getSources, getToolStats, countryName } from "@/lib/analytics-server";

/** CSV exports for administrators only. */
export async function GET(req: Request) {
  const auth = requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const url = new URL(req.url);
  const type = url.searchParams.get("type") ?? "daily";
  const from = new Date(url.searchParams.get("from") ?? new Date(Date.now() - 30 * 86400000).toISOString());
  const to = new Date(url.searchParams.get("to") ?? new Date().toISOString());
  if (isNaN(from.getTime()) || isNaN(to.getTime()) || to < from) return NextResponse.json({ error: "Invalid date range." }, { status: 400 });
  const range = { from, to };

  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const toCsv = (rows: Record<string, unknown>[]) => rows.length ? [Object.keys(rows[0]).join(","), ...rows.map(r => Object.values(r).map(esc).join(","))].join("\n") : "no_data";

  let rows: Record<string, unknown>[] = [];
  switch (type) {
    case "tools": rows = ((await getToolStats(range)) ?? []).map(r => ({ tool: r.name, slug: r.slug, category: r.category, views: r.views, uses: r.uses, copies: r.copies, shares: r.shares, sessions: r.sessions })); break;
    case "countries": rows = ((await getCountries(range)) ?? []).map(r => ({ country_code: r.countryCode, country: countryName(r.countryCode), sessions: r.sessions })); break;
    case "sources": rows = ((await getSources(range)) ?? []).map(r => ({ source: r.source, medium: r.medium, campaign: r.campaign, sessions: r.sessions })); break;
    case "devices": { const d = await getDevices(range); rows = (d?.devices ?? []).map(r => ({ device: r.deviceType, sessions: r.sessions })); break; }
    case "visitors":
    case "daily":
    default: rows = ((await getDailySeries(range)) ?? []).map(r => ({ date: new Date(r.day).toISOString().slice(0, 10), visitors: r.visitors, sessions: r.sessions, page_views: r.pageViews, tool_uses: r.toolUses })); break;
  }

  return new NextResponse(toCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="dailytools-${type}-${from.toISOString().slice(0, 10)}-to-${to.toISOString().slice(0, 10)}.csv"`,
    },
  });
}
