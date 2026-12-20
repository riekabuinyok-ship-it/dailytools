/**
 * Per-tool public usage statistics specification.
 *
 * Every public tool declares which counters it records and which tiles its
 * "Worldwide Usage" card shows. Statistics are tool-specific on purpose: a
 * wheel page never shows word searches, an age calculator never shows spins.
 *
 * Metric keys:
 *  - "uses"            primary successful activity (always incremented by 1 per activity)
 *  - "results"         items produced by the activity (words found, names generated, winners drawn…)
 *  - "participants"    people assigned (Team Picker)
 *  - "wordsCounted"    words analysed (Word Counter)
 *  - "durationSeconds" completed animation seconds (wheels) — hours = seconds / 3600
 */

export type StatIcon =
  | "activity" | "clock" | "calendar" | "calendarRange" | "search" | "fileText" | "hash"
  | "users" | "trophy" | "dices" | "sparkles" | "type" | "cake" | "arrowLeftRight" | "shuffle" | "baby";

export type StatScope = "lifetime" | "today" | "month";
export type StatFormat = "count" | "hours";

export interface StatTile {
  metric: StatMetricKey;
  scope: StatScope;
  label: string;
  icon: StatIcon;
  format?: StatFormat;
}

export type StatMetricKey = "uses" | "results" | "participants" | "wordsCounted" | "durationSeconds";

export interface ToolStatSpec {
  slug: string;
  /** Counters this tool is allowed to record (server-side allowlist). */
  metrics: StatMetricKey[];
  tiles: StatTile[];
}

const uses = (label: string, icon: StatIcon = "activity"): StatTile => ({ metric: "uses", scope: "lifetime", label, icon });
const today = (label: string, icon: StatIcon = "calendar"): StatTile => ({ metric: "uses", scope: "today", label, icon });
const month = (label: string, icon: StatIcon = "calendarRange"): StatTile => ({ metric: "uses", scope: "month", label, icon });
const results = (label: string, icon: StatIcon = "sparkles"): StatTile => ({ metric: "results", scope: "lifetime", label, icon });

/** Search-style word tools: searches + words found. */
function wordSearch(slug: string, resultLabel: string, resultIcon: StatIcon = "type"): ToolStatSpec {
  return {
    slug,
    metrics: ["uses", "results"],
    tiles: [uses("Total searches", "search"), results(resultLabel, resultIcon), today("Searches today"), month("Searches this month")],
  };
}

/** Name generators: names generated + generations. */
function nameGenerator(slug: string): ToolStatSpec {
  return {
    slug,
    metrics: ["uses", "results"],
    tiles: [results("Total names generated", "baby"), uses("Total generations"), today("Generations today"), month("Generations this month")],
  };
}

/** Spinning wheels: spins + real completed animation time. */
function wheel(slug: string): ToolStatSpec {
  return {
    slug,
    metrics: ["uses", "durationSeconds"],
    tiles: [
      uses("Total wheel spins", "dices"),
      { metric: "durationSeconds", scope: "lifetime", label: "Total spinning hours", icon: "clock", format: "hours" },
      today("Spins today"),
      month("Spins this month"),
    ],
  };
}

/** Unit converters. */
function converter(slug: string): ToolStatSpec {
  return {
    slug,
    metrics: ["uses"],
    tiles: [uses("Total conversions", "arrowLeftRight"), today("Conversions today"), month("Conversions this month")],
  };
}

/** Simple calculators with a single activity counter. */
function single(slug: string, lifetimeLabel: string, todayLabel: string, monthLabel: string, icon: StatIcon): ToolStatSpec {
  return { slug, metrics: ["uses"], tiles: [uses(lifetimeLabel, icon), today(todayLabel), month(monthLabel)] };
}

const SPECS: ToolStatSpec[] = [
  // ---- Word tools ----
  wordSearch("word-unscrambler", "Total words found"),
  wordSearch("word-finder", "Total words found"),
  wordSearch("anagram-solver", "Total anagrams found"),
  {
    slug: "word-counter",
    metrics: ["uses", "wordsCounted"],
    tiles: [
      uses("Total texts analysed", "fileText"),
      { metric: "wordsCounted", scope: "lifetime", label: "Total words counted", icon: "hash" },
      today("Analyses today"),
      month("Analyses this month"),
    ],
  },
  {
    slug: "random-word-generator",
    metrics: ["uses", "results"],
    tiles: [results("Total words generated", "type"), uses("Total generations"), today("Generations today"), month("Generations this month")],
  },
  wordSearch("crossword-solver", "Total matches found"),
  wordSearch("scrabble-word-finder", "Total words found"),

  // ---- Age calculators ----
  single("age-calculator", "Total age calculations", "Calculations today", "Calculations this month", "cake"),
  single("age-difference-calculator", "Total differences calculated", "Calculations today", "Calculations this month", "cake"),
  single("days-until-birthday", "Total countdowns calculated", "Calculations today", "Calculations this month", "cake"),
  single("next-birthday-calculator", "Total birthdays calculated", "Calculations today", "Calculations this month", "cake"),

  // ---- Name generators ----
  nameGenerator("random-name-generator"),
  nameGenerator("business-name-generator"),
  nameGenerator("baby-name-generator"),
  nameGenerator("username-generator"),
  nameGenerator("fantasy-name-generator"),
  nameGenerator("gaming-name-generator"),
  nameGenerator("team-name-generator"),
  nameGenerator("brand-name-generator"),

  // ---- Wheels & pickers ----
  wheel("wheel-of-names"),
  wheel("yes-no-wheel"),
  single("random-picker", "Total random selections", "Selections today", "Selections this month", "shuffle"),
  {
    slug: "team-picker",
    metrics: ["uses", "results", "participants"],
    tiles: [
      results("Total teams generated", "users"),
      { metric: "participants", scope: "lifetime", label: "Total participants assigned", icon: "users" },
      today("Team splits today"),
      month("Team splits this month"),
    ],
  },
  {
    slug: "giveaway-winner-picker",
    metrics: ["uses", "results"],
    tiles: [uses("Total draws", "trophy"), results("Total winners drawn", "trophy"), today("Draws today"), month("Draws this month")],
  },
  {
    slug: "random-number-generator",
    metrics: ["uses", "results"],
    tiles: [results("Total numbers generated", "dices"), uses("Total generations"), today("Generations today"), month("Generations this month")],
  },
  single("decision-maker", "Total decisions made", "Decisions today", "Decisions this month", "shuffle"),
  single("classroom-name-picker", "Total students picked", "Picks today", "Picks this month", "users"),

  // ---- Unit converters ----
  converter("length-converter"),
  converter("weight-converter"),
  converter("temperature-converter"),
  converter("speed-converter"),
  converter("area-converter"),
  converter("volume-converter"),
  converter("time-converter"),
  converter("data-storage-converter"),
  converter("pressure-converter"),
];

export const TOOL_STAT_SPECS: Record<string, ToolStatSpec> = Object.fromEntries(SPECS.map(s => [s.slug, s]));
export const TOOL_STAT_SLUGS = SPECS.map(s => s.slug);

export function getToolStatSpec(slug: string): ToolStatSpec | null {
  return TOOL_STAT_SPECS[slug] ?? null;
}

/** Maximum amount a single recorded activity may add to one counter. */
export const MAX_METRIC_INCREMENT = 100_000;
/** Maximum completed animation seconds a single activity may record. */
export const MAX_DURATION_SECONDS = 600;

/** Shape returned by GET /api/public/tools/[slug]/statistics and the activity endpoint. */
export interface ToolStatistics {
  slug: string;
  name: string;
  lifetime: { uses: number; metrics: Record<string, number> };
  today: { uses: number; metrics: Record<string, number> };
  month: { uses: number; metrics: Record<string, number> };
  updatedAt: string;
}

export function emptyStatistics(slug: string, name: string): ToolStatistics {
  const blank = () => ({ uses: 0, metrics: {} as Record<string, number> });
  return { slug, name, lifetime: blank(), today: blank(), month: blank(), updatedAt: new Date().toISOString() };
}

/** Formats a counter for display. Hours keep two decimals so small totals stay visible. */
export function formatStatValue(value: number, format: StatFormat = "count"): string {
  if (!Number.isFinite(value)) return "0";
  if (format === "hours") {
    const hours = value / 3600;
    if (hours === 0) return "0";
    if (hours < 1) return `${hours.toFixed(2)} h`;
    if (hours < 100) return `${hours.toFixed(1)} h`;
    return `${Math.round(hours).toLocaleString("en-US")} h`;
  }
  return Math.round(value).toLocaleString("en-US");
}
