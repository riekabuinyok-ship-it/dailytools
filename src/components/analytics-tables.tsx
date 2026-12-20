"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";

type ToolRow = { slug: string; name: string; category: string; views: number; uses: number; copies: number; shares: number; sessions: number };
type SortKey = "views" | "uses" | "copies" | "shares" | "sessions";

/** Ranked tools table with sorting by each metric. */
export function ToolsTable({ rows }: { rows: ToolRow[] }) {
  const [sort, setSort] = useState<SortKey>("views");
  const [dir, setDir] = useState<"desc" | "asc">("desc");
  const sorted = useMemo(() => [...rows].sort((a, b) => (dir === "desc" ? b[sort] - a[sort] : a[sort] - b[sort])), [rows, sort, dir]);
  const toggle = (k: SortKey) => { if (k === sort) setDir(d => (d === "desc" ? "asc" : "desc")); else { setSort(k); setDir("desc"); } };
  if (!rows.length) return <p className="py-8 text-center font-body text-body-sm text-on-surface-variant">No tool activity recorded for this period.</p>;
  const head = (label: string, key: SortKey) => (
    <th scope="col" className="px-3 py-2 text-left">
      <button type="button" onClick={() => toggle(key)} className="inline-flex items-center gap-1 font-mono text-label-sm uppercase text-on-surface-variant hover:text-primary">
        {label}<Icon name={sort === key ? (dir === "desc" ? "arrow_downward" : "arrow_upward") : "unfold_more"} className="text-[14px]" />
      </button>
    </th>
  );
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead className="border-b border-outline-variant">
          <tr>
            <th scope="col" className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">Tool</th>
            <th scope="col" className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">Category</th>
            {head("Views", "views")}{head("Uses", "uses")}{head("Copies", "copies")}{head("Shares", "shares")}{head("Sessions", "sessions")}
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant">
          {sorted.map(r => (
            <tr key={r.slug} className="hover:bg-surface-container-low">
              <td className="px-3 py-2 font-body text-body-sm"><Link href={`/admin/analytics/tools/${r.slug}`} className="text-primary hover:underline">{r.name}</Link></td>
              <td className="px-3 py-2 font-body text-body-sm text-on-surface-variant">{r.category}</td>
              <td className="px-3 py-2 font-mono text-mono-md tabular-nums">{r.views}</td>
              <td className="px-3 py-2 font-mono text-mono-md tabular-nums">{r.uses}</td>
              <td className="px-3 py-2 font-mono text-mono-md tabular-nums">{r.copies}</td>
              <td className="px-3 py-2 font-mono text-mono-md tabular-nums">{r.shares}</td>
              <td className="px-3 py-2 font-mono text-mono-md tabular-nums">{r.sessions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

type LiveEvent = { eventType: string; pagePath: string; toolSlug: string; deviceType: string; countryCode: string; createdAt: string };

/** Near-real-time activity panel (polling every 15s). Shows estimated active sessions. */
export function LiveActivityPanel() {
  const [state, setState] = useState<{ configured: boolean; activeSessions: number; recent: LiveEvent[] } | null>(null);
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const r = await fetch("/api/admin/analytics/live", { cache: "no-store" });
        const d = await r.json();
        if (!cancelled) setState(d);
      } catch { /* keep last state */ }
    };
    load();
    const id = setInterval(load, 15000);
    return () => { cancelled = true; clearInterval(id); };
  }, []);

  if (!state) return <p className="font-body text-body-sm text-on-surface-variant">Loading activity…</p>;
  if (!state.configured) return <p className="font-body text-body-sm text-on-surface-variant">Connect a database to see live activity.</p>;
  return (
    <div>
      <p className="font-headline text-headline-md text-primary tabular-nums">{state.activeSessions}</p>
      <p className="font-body text-body-sm text-on-surface-variant">estimated active sessions (last 5 minutes)</p>
      <ul className="mt-gutter-md divide-y divide-outline-variant">
        {state.recent.map((e, i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2 font-body text-body-sm">
            <span className="font-mono text-label-sm uppercase text-on-surface-variant">{e.eventType}</span>
            <span className="truncate text-on-surface">{e.toolSlug || e.pagePath}</span>
            <span className="text-on-surface-variant">{e.deviceType}{e.countryCode ? ` · ${e.countryCode}` : ""} · {new Date(e.createdAt).toLocaleTimeString()}</span>
          </li>
        ))}
        {!state.recent.length && <li className="py-2 font-body text-body-sm text-on-surface-variant">No recent events.</li>}
      </ul>
    </div>
  );
}
