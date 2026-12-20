"use client";
/**
 * Client-side recording of successful tool activities.
 *
 * Only counter amounts are sent (e.g. how many words were found) — never the
 * visitor's inputs. The server validates the metric keys against the tool's own
 * specification and atomically increments PostgreSQL, then returns the refreshed
 * public aggregates so the page can update immediately.
 */
import { useEffect, useRef } from "react";
import type { ToolStatistics } from "./tool-stats";

export const TOOL_STATS_EVENT = "dt-tool-statistics";

let currentSlug: string | null = null;

/** Set by the tool page so activities are attributed to the right tool. */
export function setToolUsageContext(slug: string | null): void {
  currentSlug = slug;
}

export function getToolUsageContext(): string | null {
  return currentSlug;
}

/** Records one successful activity. Resolves to the refreshed statistics when the server confirms it. */
export async function recordToolActivity(metrics?: Record<string, number>, durationSeconds?: number): Promise<ToolStatistics | null> {
  if (typeof window === "undefined" || !currentSlug) return null;
  try {
    const res = await fetch(`/api/public/tools/${encodeURIComponent(currentSlug)}/activity`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({ metrics: metrics ?? {}, ...(durationSeconds !== undefined ? { durationSeconds } : {}) }),
    });
    if (!res.ok) return null;
    const stats = (await res.json()) as ToolStatistics;
    window.dispatchEvent(new CustomEvent<ToolStatistics>(TOOL_STATS_EVENT, { detail: stats }));
    return stats;
  } catch {
    return null;
  }
}

/**
 * Records an activity once the value has settled, so live-updating tools count
 * one genuine analysis per settled change instead of one per keystroke.
 * The first invocation (mount) is never recorded — opening a page is not usage.
 */
export function useSettledActivity(run: () => void, deps: unknown[], delayMs = 900): void {
  const ref = useRef(run);
  const key = JSON.stringify(deps ?? []);
  const prevKey = useRef<string | null>(null);
  useEffect(() => { ref.current = run; });
  useEffect(() => {
    if (prevKey.current === key) return;
    prevKey.current = key;
    const timer = setTimeout(() => ref.current(), delayMs);
    return () => clearTimeout(timer);
  }, [key, delayMs]);
}
