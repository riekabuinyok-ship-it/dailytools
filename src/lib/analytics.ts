"use client";
/**
 * Client-side analytics: consent handling, session/visitor identifiers, GA4 forwarding and
 * first-party event ingestion. Never sends tool inputs, names, dates of birth or list contents.
 */
import { secureRandomInt } from "./utils";

const CONSENT_KEY = "dt-consent";
const SESSION_KEY = "dt-session-id";
const SESSION_TS_KEY = "dt-session-ts";
const VISITOR_KEY = "dt-visitor-id";
const FIRST_VISIT_KEY = "dt-first-visit";
export const SESSION_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutes of inactivity ends a session

export type Consent = { analytics: boolean; ads: boolean; updatedAt: string };
export const CONSENT_EVENT = "dt-consent-change";

/**
 * Reads the stored decision. Consents saved before advertising was added have no `ads` field;
 * they are treated as "advertising not granted" so ads never load without an explicit decision.
 */
export function getConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Consent>;
    if (typeof parsed?.analytics !== "boolean") return null;
    return {
      analytics: parsed.analytics,
      ads: parsed.ads === true,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch { return null; }
}

/** One decision covers analytics and advertising; `ads` defaults to the same value as `analytics`. */
export function setConsent(analytics: boolean, ads: boolean = analytics): void {
  if (typeof window === "undefined") return;
  const value: Consent = { analytics, ads, updatedAt: new Date().toISOString() };
  try { localStorage.setItem(CONSENT_KEY, JSON.stringify(value)); } catch {}
  if (!analytics) { try { localStorage.removeItem(VISITOR_KEY); } catch {} }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}
export function hasAnalyticsConsent(): boolean { return getConsent()?.analytics === true; }
/** Google AdSense (Auto ads) loads only when this is true. */
export function hasAdsConsent(): boolean { return getConsent()?.ads === true; }

function randomId(): string {
  try { return crypto.randomUUID(); } catch { return `${Date.now().toString(36)}-${secureRandomInt(1e9).toString(36)}`; }
}

/** Session id rotates after 30 minutes without activity (documented session rule). */
export function getSessionId(): string {
  if (typeof window === "undefined") return "";
  try {
    const now = Date.now();
    const last = Number(sessionStorage.getItem(SESSION_TS_KEY) ?? 0);
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id || !last || now - last > SESSION_TIMEOUT_MS) id = randomId();
    sessionStorage.setItem(SESSION_KEY, id);
    sessionStorage.setItem(SESSION_TS_KEY, String(now));
    return id;
  } catch { return ""; }
}
/** Anonymous visitor id — only created when analytics consent is granted. */
export function getVisitorId(): string | null {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return null;
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) { id = randomId(); localStorage.setItem(VISITOR_KEY, id); }
    return id;
  } catch { return null; }
}

/** Remove emails, long digit runs and cap length so search terms stay non-identifying. */
export function sanitizeSearchTerm(term: string): string {
  return term
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\S+@\S+\.\S+/g, " ")
    .replace(/\d{3,}/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
}

type Params = Record<string, string | number | boolean | undefined>;
declare global { interface Window { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] } }

/** Campaign parameters are captured once per session from the landing URL. */
function getUtm(): { source?: string; medium?: string; campaign?: string } {
  try {
    const cached = sessionStorage.getItem("dt-utm");
    if (cached) return JSON.parse(cached);
    const p = new URLSearchParams(window.location.search);
    const utm = { source: p.get("utm_source") ?? undefined, medium: p.get("utm_medium") ?? undefined, campaign: p.get("utm_campaign") ?? undefined };
    sessionStorage.setItem("dt-utm", JSON.stringify(utm));
    return utm;
  } catch { return {}; }
}

export function track(eventType: string, params: Params = {}): void {
  if (typeof window === "undefined" || !hasAnalyticsConsent()) return;
  const sessionId = getSessionId();
  if (!sessionId) return;

  // GA4 (only when the measurement id is configured and the script is loaded)
  try { window.gtag?.("event", eventType, params); } catch {}

  // First-party PostgreSQL analytics
  try {
    fetch("/api/analytics/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        eventType,
        toolSlug: typeof params.tool_slug === "string" ? params.tool_slug : "",
        categorySlug: typeof params.category_slug === "string" ? params.category_slug : "",
        pagePath: typeof window !== "undefined" ? window.location.pathname : "",
        referrer: typeof document !== "undefined" ? document.referrer : "",
        sessionId,
        visitorId: getVisitorId() ?? undefined,
        searchTerm: typeof params.search_term === "string" ? sanitizeSearchTerm(params.search_term) : undefined,
        resultsCount: typeof params.results_count === "number" ? params.results_count : undefined,
        consent: true,
        ...getUtm(),
      }),
    }).catch(() => {});
  } catch {}

  // First visit / session start markers (once per session)
  try {
    if (!sessionStorage.getItem("dt-session-started")) {
      sessionStorage.setItem("dt-session-started", "1");
      track("session_start", {});
      if (!localStorage.getItem(FIRST_VISIT_KEY)) { localStorage.setItem(FIRST_VISIT_KEY, "1"); track("first_visit", {}); }
    }
  } catch {}
}

let lastPath: string | null = null;
/** Sends a single page_view per client-side navigation (no duplicates). */
export function trackPageView(path: string): void {
  if (path === lastPath) return;
  lastPath = path;
  track("page_view", { page_path: path });
}

/* ---- Tool context so shared components (e.g. copy buttons) can attribute events ---- */
let currentTool: { slug: string; name: string; categorySlug: string; categoryName: string } | null = null;
export function setToolContext(ctx: typeof currentTool): void { currentTool = ctx; }
export function trackToolEvent(eventType: "tool_use" | "tool_result" | "tool_copy" | "tool_shared" | "wheel_spin" | "name_generated" | "age_calculated" | "unit_converted", extra: Params = {}): void {
  if (!currentTool) return;
  track(eventType, {
    tool_name: currentTool.name,
    tool_slug: currentTool.slug,
    category_name: currentTool.categoryName,
    category_slug: currentTool.categorySlug,
    ...extra,
  });
}
