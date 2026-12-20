"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity, ArrowLeftRight, Baby, Cake, Calendar, CalendarRange, Clock, Dices, FileText, Hash,
  Search, Shuffle, Sparkles, Trophy, Type, Users, type LucideIcon,
} from "lucide-react";
import { formatStatValue, getToolStatSpec, type StatFormat, type StatIcon, type StatTile, type ToolStatistics } from "@/lib/tool-stats";
import { setToolUsageContext, TOOL_STATS_EVENT } from "@/lib/tool-usage";

const ICONS: Record<StatIcon, LucideIcon> = {
  activity: Activity, clock: Clock, calendar: Calendar, calendarRange: CalendarRange, search: Search,
  fileText: FileText, hash: Hash, users: Users, trophy: Trophy, dices: Dices, sparkles: Sparkles,
  type: Type, cake: Cake, arrowLeftRight: ArrowLeftRight, shuffle: Shuffle, baby: Baby,
};

/** Public statistics refresh automatically every 45 seconds (within the 30–60 second window). */
const REFRESH_MS = 45_000;

function readValue(stats: ToolStatistics, tile: StatTile): number {
  const bucket = stats[tile.scope];
  const raw = tile.metric === "uses" ? bucket.uses : bucket.metrics[tile.metric] ?? 0;
  return Number.isFinite(raw) ? raw : 0;
}

/** Tweens towards the new value so counters never jump. Honours reduced-motion preferences. */
function AnimatedNumber({ value, format }: { value: number; format?: StatFormat }) {
  const [display, setDisplay] = useState(value);
  const shown = useRef(value);

  useEffect(() => {
    const from = shown.current;
    if (from === value) return;
    const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { shown.current = value; setDisplay(value); return; }
    const duration = 600;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (value - from) * eased;
      shown.current = current;
      setDisplay(current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);

  return <>{formatStatValue(display, format)}</>;
}

function relativeTime(iso: string, now: number): string {
  const seconds = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (!Number.isFinite(seconds)) return "just now";
  if (seconds < 10) return "just now";
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  return `${Math.floor(hours / 24)} d ago`;
}

/**
 * "Worldwide Usage" — genuine per-tool activity counters read from PostgreSQL.
 * Never simulated: values only change when the server reports recorded activity.
 */
export function ToolStatistics({ slug, name }: { slug: string; name: string }) {
  const spec = getToolStatSpec(slug);
  const [stats, setStats] = useState<ToolStatistics | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/tools/${encodeURIComponent(slug)}/statistics`, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error("unavailable");
      setStats((await res.json()) as ToolStatistics);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [slug]);

  useEffect(() => {
    setToolUsageContext(slug);
    void load();
    const refresh = setInterval(() => { void load(); }, REFRESH_MS);
    const onActivity = (event: Event) => {
      const detail = (event as CustomEvent<ToolStatistics>).detail;
      if (detail?.slug === slug) { setStats(detail); setFailed(false); }
    };
    const onVisible = () => { if (document.visibilityState === "visible") void load(); };
    window.addEventListener(TOOL_STATS_EVENT, onActivity);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      setToolUsageContext(null);
      clearInterval(refresh);
      window.removeEventListener(TOOL_STATS_EVENT, onActivity);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [slug, load]);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 10_000);
    return () => clearInterval(tick);
  }, []);

  if (!spec) return null;

  return (
    <section aria-labelledby="worldwide-usage" className="mx-auto max-w-7xl px-gutter-md pt-section-md lg:px-page-margin">
      <div className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <h2 id="worldwide-usage" className="font-headline text-title-lg text-on-surface">Worldwide Usage</h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1 font-mono text-label-sm uppercase text-on-surface-variant">
              <span className="h-2 w-2 animate-pulse rounded-full bg-success" aria-hidden /> Live
            </span>
          </div>
          <p className="font-mono text-label-sm text-on-surface-variant">
            {stats ? `Updated ${relativeTime(stats.updatedAt, now)}` : failed ? "Live statistics unavailable" : "Loading live statistics…"}
          </p>
        </div>

        <div className="mt-gutter-md grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
          {spec.tiles.map(tile => {
            const IconComponent = ICONS[tile.icon];
            const value = stats ? readValue(stats, tile) : 0;
            return (
              <div key={`${tile.metric}-${tile.scope}-${tile.label}`} className="flex flex-col gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-low p-gutter-md">
                <span className="flex items-center gap-gutter-xs font-mono text-label-sm uppercase text-on-surface-variant">
                  <IconComponent className="h-4 w-4 shrink-0 text-primary" aria-hidden />
                  {tile.label}
                </span>
                {stats ? (
                  <p className="min-h-[30px] font-headline text-headline-md tabular-nums text-on-surface">
                    <AnimatedNumber value={value} format={tile.format} />
                  </p>
                ) : (
                  <p className="min-h-[30px] font-headline text-headline-md" aria-hidden>
                    <span className="block h-[30px] w-24 animate-pulse rounded bg-surface-container" />
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-gutter-sm font-body text-body-sm text-on-surface-variant">
          Counted from real, completed {name} activity recorded worldwide. Page views are never counted.
        </p>
      </div>
    </section>
  );
}
