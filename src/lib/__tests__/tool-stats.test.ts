import { describe, expect, it } from "vitest";
import { TOOLS } from "@/data/tools";
import {
  TOOL_STAT_SLUGS, TOOL_STAT_SPECS, emptyStatistics, formatStatValue, getToolStatSpec,
  MAX_DURATION_SECONDS, MAX_METRIC_INCREMENT,
} from "@/lib/tool-stats";

describe("per-tool public statistics", () => {
  it("every public tool has its own statistics specification", () => {
    const missing = TOOLS.filter(t => !getToolStatSpec(t.slug)).map(t => t.slug);
    expect(missing).toEqual([]);
    expect(new Set(TOOL_STAT_SLUGS).size).toBe(TOOL_STAT_SLUGS.length);
  });

  it("every specification records uses and only shows counters it actually records", () => {
    for (const spec of Object.values(TOOL_STAT_SPECS)) {
      expect(spec.metrics).toContain("uses");
      expect(spec.tiles.length).toBeGreaterThanOrEqual(3);
      for (const tile of spec.tiles) {
        expect(spec.metrics).toContain(tile.metric);
        expect(tile.label.length).toBeGreaterThan(3);
      }
      // Lifetime, today and month usage are always published.
      expect(spec.tiles.some(t => t.scope === "lifetime")).toBe(true);
      expect(spec.tiles.some(t => t.scope === "today")).toBe(true);
      expect(spec.tiles.some(t => t.scope === "month")).toBe(true);
    }
  });

  it("statistics stay tool-specific", () => {
    const wheel = getToolStatSpec("wheel-of-names")!;
    expect(wheel.tiles.some(t => t.metric === "durationSeconds" && t.format === "hours")).toBe(true);
    expect(wheel.tiles.some(t => t.label.toLowerCase().includes("spin"))).toBe(true);

    // A wheel page must never show another tool's counters.
    for (const tile of wheel.tiles) expect(tile.label.toLowerCase()).not.toMatch(/search|age|conversion|name/);

    const age = getToolStatSpec("age-calculator")!;
    expect(age.metrics).toEqual(["uses"]);
    for (const tile of age.tiles) expect(tile.label.toLowerCase()).not.toMatch(/spin|search/);

    const unscrambler = getToolStatSpec("word-unscrambler")!;
    expect(unscrambler.tiles.some(t => t.metric === "results")).toBe(true);
    expect(unscrambler.metrics).not.toContain("durationSeconds");

    const converter = getToolStatSpec("length-converter")!;
    expect(converter.metrics).toEqual(["uses"]);
  });

  it("wheels publish spinning hours from recorded animation seconds", () => {
    expect(formatStatValue(3600, "hours")).toBe("1.0 h");
    expect(formatStatValue(90, "hours")).toBe("0.03 h");
    expect(formatStatValue(0, "hours")).toBe("0");
    expect(formatStatValue(3800, "hours")).toBe("1.1 h");
  });

  it("counts are formatted for readability and never invented", () => {
    expect(formatStatValue(0)).toBe("0");
    expect(formatStatValue(1234567)).toBe("1,234,567");
    expect(formatStatValue(12.6)).toBe("13");
    const blank = emptyStatistics("wheel-of-names", "Wheel of Names");
    expect(blank.lifetime.uses).toBe(0);
    expect(blank.today.uses).toBe(0);
    expect(blank.month.uses).toBe(0);
  });

  it("single activities are bounded", () => {
    expect(MAX_METRIC_INCREMENT).toBeGreaterThan(0);
    expect(MAX_DURATION_SECONDS).toBeGreaterThan(0);
  });
});
