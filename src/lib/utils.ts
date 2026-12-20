import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * Semantic colour names from the design tokens. tailwind-merge must be told about them,
 * otherwise it treats `text-on-primary` as a font size and silently drops it whenever a
 * real font-size class such as `text-label-lg` is present — which left primary buttons
 * with dark text on the primary blue (a WCAG contrast failure).
 */
const SEMANTIC_COLORS = [
  "primary", "on-primary", "primary-container", "on-primary-container",
  "secondary", "on-secondary", "secondary-container", "on-secondary-container",
  "tertiary", "on-tertiary", "tertiary-container", "on-tertiary-container",
  "error", "on-error", "surface", "on-surface", "on-surface-variant",
  "surface-container", "surface-container-low", "surface-container-lowest", "surface-container-high",
  "inverse-surface", "inverse-on-surface", "outline", "outline-variant",
  "background", "on-background", "accent", "success", "warning", "ink", "muted", "line", "surface2", "bg",
];

/** Custom type-scale names from tailwind.config.ts — these must not be mistaken for colours. */
const TYPE_SCALE = [
  "display-lg", "display-lg-mobile", "headline-lg", "headline-lg-mobile", "headline-md",
  "title-lg", "title-md", "body-lg", "body-md", "body-sm", "label-lg", "label-sm", "mono-md",
];

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "text-color": [{ text: SEMANTIC_COLORS }],
      "font-size": [{ text: TYPE_SCALE }],
      "bg-color": [{ bg: SEMANTIC_COLORS }],
      "border-color": [{ border: SEMANTIC_COLORS }],
      "ring-color": [{ ring: SEMANTIC_COLORS }],
    },
  },
});

export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }

/** Cryptographically secure integer in [0, max). Falls back to Math.random only if WebCrypto unavailable (non-browser tests). */
export function secureRandomInt(max: number): number {
  if (max <= 0) throw new Error("max must be positive");
  const c = (globalThis as any).crypto as Crypto | undefined;
  if (c?.getRandomValues) {
    const arr = new Uint32Array(1);
    const limit = Math.floor(0xffffffff / max) * max;
    let x: number;
    do { c.getRandomValues(arr); x = arr[0]; } while (x >= limit);
    return x % max;
  }
  return Math.floor(Math.random() * max);
}
export function shuffleSecure<T>(arr: readonly T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = secureRandomInt(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export function pickSecure<T>(arr: readonly T[]): T { return arr[secureRandomInt(arr.length)]; }
export function sampleSecure<T>(arr: readonly T[], n: number): T[] { return shuffleSecure(arr).slice(0, Math.max(0, Math.min(n, arr.length))); }
export function formatNumber(n: number, digits = 6): string {
  if (!isFinite(n)) return "—";
  const rounded = Number.parseFloat(n.toPrecision(12));
  return rounded.toLocaleString("en-US", { maximumFractionDigits: digits });
}
export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { return false; }
}
