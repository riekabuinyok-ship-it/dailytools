import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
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
