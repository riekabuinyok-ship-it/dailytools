import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ICON_NAMES } from "@/components/icon";

const SRC = join(process.cwd(), "src");

function sourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) out.push(...sourceFiles(p));
    else if (/\.(tsx|ts)$/.test(entry)) out.push(p);
  }
  return out;
}

/** Every icon name referenced by <Icon name="…">, name={…} expressions, icon: "…" data and CATEGORY_ICON. */
function usedIconNames(): string[] {
  const names = new Set<string>();
  for (const file of sourceFiles(SRC)) {
    if (file.includes("__tests__")) continue;
    const text = readFileSync(file, "utf8");
    if (!text.includes('from "@/components/icon"') && !text.includes("CATEGORY_ICON")) continue;

    for (const m of text.matchAll(/<Icon\b[^>]*?name=(?:"([a-z0-9_]+)"|\{[^}]*?\})/g)) {
      if (m[1]) { names.add(m[1]); continue; }
      // Drop comparisons such as (dir === "desc") so only icon names are collected.
      const expr = m[0].replace(/[=!]==?\s*"[^"]*"/g, " ");
      for (const s of expr.matchAll(/"([a-z0-9_]+)"/g)) names.add(s[1]);
    }
    for (const m of text.matchAll(/\bicon:\s*"([a-z0-9_]+)"/g)) names.add(m[1]);
    if (file.endsWith("icon.tsx")) {
      for (const m of text.matchAll(/"[a-z-]+":\s*"([a-z0-9_]+)"/g)) names.add(m[1]);
    }
  }
  return [...names].sort();
}

describe("icon coverage", () => {
  it("every icon name used in the codebase has an inline SVG mapping", () => {
    const used = usedIconNames();
    expect(used.length).toBeGreaterThan(20);
    const missing = used.filter(n => !ICON_NAMES.includes(n));
    expect(missing, `Add these to the ICONS map in src/components/icon.tsx: ${missing.join(", ")}`).toEqual([]);
  });

  it("no icon font is requested anywhere", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC)) {
      if (file.includes("__tests__")) continue;
      const text = readFileSync(file, "utf8");
      if (/fonts\.googleapis\.com\/css2\?family=Material\+Symbols/.test(text)) offenders.push(file);
      if (/material-symbols-outlined/.test(text) && !file.endsWith("globals.css")) offenders.push(file);
    }
    expect(offenders).toEqual([]);
  });
});
