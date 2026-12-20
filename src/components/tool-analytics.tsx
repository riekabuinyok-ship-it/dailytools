"use client";
import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import { setToolContext, track, trackToolEvent } from "@/lib/analytics";

type Ctx = { track: (event: Parameters<typeof trackToolEvent>[0], extra?: Record<string, string | number | boolean>) => void };
const ToolAnalyticsContext = createContext<Ctx>({ track: () => {} });

/** Sets the current tool for event attribution and records a tool_view on mount. */
export function ToolAnalyticsProvider({ toolSlug, toolName, categorySlug, categoryName, children }: {
  toolSlug: string; toolName: string; categorySlug: string; categoryName: string; children: ReactNode;
}) {
  useEffect(() => {
    setToolContext({ slug: toolSlug, name: toolName, categorySlug, categoryName });
    track("tool_view", { tool_name: toolName, tool_slug: toolSlug, category_name: categoryName, category_slug: categorySlug });
    return () => setToolContext(null);
  }, [toolSlug, toolName, categorySlug, categoryName]);

  const value = useMemo<Ctx>(() => ({ track: (event, extra) => trackToolEvent(event, extra) }), []);
  return <ToolAnalyticsContext.Provider value={value}>{children}</ToolAnalyticsContext.Provider>;
}

export function useToolAnalytics(): Ctx { return useContext(ToolAnalyticsContext); }
