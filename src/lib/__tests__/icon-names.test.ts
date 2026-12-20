import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MATERIAL_ICON_NAMES, MATERIAL_ICONS_CSS } from "@/lib/icon-names";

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

/** Every Material Symbols name referenced by <Icon name="…">, name={…} expressions, icon: "…" data and CATEGORY_ICON. */
function usedIconNames(): string[] {
  const names = new Set<string>();
  for (const file of sourceFiles(SRC)) {
    if (file.includes("__tests__")) continue;
    const text = readFileSync(file, "utf8");
    // Only files that render Material Symbols icons can contribute names.
    if (!text.includes('from "@/components/icon"') && !text.includes("CATEGORY_ICON")) continue;

    // <Icon … name="foo" …> and name={…} expressions
    for (const m of text.matchAll(/<Icon\b[^>]*?name=(?:"([a-z0-9_]+)"|\{[^}]*?\})/g)) {
      if (m[1]) { names.add(m[1]); continue; }
      // Drop comparisons such as (dir === "desc") so only icon names are collected.
      const expr = m[0].replace(/[=!]==?\s*"[^"]*"/g, " ");
      for (const s of expr.matchAll(/"([a-z0-9_]+)"/g)) names.add(s[1]);
    }
    // icon: "foo" entries in page data (homepage feature cards)
    for (const m of text.matchAll(/\bicon:\s*"([a-z0-9_]+)"/g)) names.add(m[1]);
    // Category icon map values live in the icon component itself
    if (file.endsWith("icon.tsx")) {
      for (const m of text.matchAll(/"[a-z-]+":\s*"([a-z0-9_]+)"/g)) names.add(m[1]);
    }
  }
  return [...names].sort();
}

describe("material icon subset", () => {
  it("covers every icon name used in the codebase", () => {
    const used = usedIconNames();
    expect(used.length).toBeGreaterThan(20);
    const missing = used.filter(n => !(MATERIAL_ICON_NAMES as readonly string[]).includes(n));
    expect(missing, `Add these to MATERIAL_ICON_NAMES: ${missing.join(", ")}`).toEqual([]);
  });

  it("requests a subsetted font, not the full 1 MB variable font", () => {
    expect(MATERIAL_ICONS_CSS).toContain("text=");
    expect(MATERIAL_ICONS_CSS).toContain("display=block");
    expect(MATERIAL_ICONS_CSS.startsWith("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined")).toBe(true);
  });

  it("has no duplicate or malformed names", () => {
    expect(new Set(MATERIAL_ICON_NAMES).size).toBe(MATERIAL_ICON_NAMES.length);
    for (const n of MATERIAL_ICON_NAMES) expect(n).toMatch(/^[a-z0-9_]+$/);
  });
});
