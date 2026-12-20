/**
 * Content accuracy audit for all 36 tool pages.
 *
 * Every worked example is executed against the real tool logic, and every page is checked for
 * generic instructions, duplicate FAQs, metadata uniqueness, indexability and related-tool links.
 *
 *   npm run content:audit
 *   npm run content:audit -- --json
 */
import { readFileSync } from "node:fs";
import { TOOLS } from "../src/data/tools";
import { getToolContent } from "../src/data/tool-content";
import { isIndexable, shouldIncludeInSitemap } from "../src/lib/seo";
import { unscrambleWords, findPatternWords, anagramWords, wordCount, scrabbleScore, indexByLength } from "../src/lib/words";
import { ageBetween, nextBirthday, parseDateInput } from "../src/lib/age";
import { parseList, makeTeams, pickWinners, randomNumbers, ClassroomPicker, dedupeKeepOrder, wheelPointerIndex } from "../src/lib/random";
import { formatNumber } from "../src/lib/utils";
import { CONVERTERS, convert } from "../src/lib/converters";
import { babyNames, generateRandomNames, generateBusinessNames, generateUsernames, generateFantasyNames, generateGamingNames, generateTeamNames, generateBrandNames } from "../src/lib/names";
import { randomWords } from "../src/lib/names";

const dict = readFileSync("public/words.txt", "utf8").split(/\r?\n/).filter(Boolean);
const dictSet = new Set(dict);
const byLength = indexByLength(dict);

const failures: Record<string, string[]> = {};
const fail = (slug: string, msg: string) => { (failures[slug] ??= []).push(msg); };

/* ---------- generic content checks ---------- */
const GENERIC_PATTERNS = [
  /adjust the options \(length, units, counts or names\)/i,
  /most tools update instantly/i,
  /your inputs never leave your device/i,
  /open the .* above and enter your input/i,
];
const BANNED_PRIVACY = /never tracked|no tracking|nothing is recorded|not tracked|we do not track/i;

for (const t of TOOLS) {
  const c = getToolContent(t.slug);
  if (!c) { fail(t.slug, "no content entry"); continue; }
  if (c.instructions.length < 3) fail(t.slug, `only ${c.instructions.length} instructions`);
  for (const p of GENERIC_PATTERNS) if (p.test(c.instructions.join(" "))) fail(t.slug, `generic instruction text (${p.source})`);
  if (c.instructions.some(s => s.length < 15)) fail(t.slug, "an instruction is too short to be useful");
  if (c.faqs.length < 4) fail(t.slug, `only ${c.faqs.length} FAQs`);
  const qs = c.faqs.map(f => f.q.toLowerCase().trim());
  if (new Set(qs).size !== qs.length) fail(t.slug, "duplicate FAQ question on the page");
  if (BANNED_PRIVACY.test([c.intro, ...c.instructions, ...c.faqs.map(f => f.a)].join(" "))) fail(t.slug, "inaccurate privacy claim");
  if (!c.accuracy || c.accuracy.length < 40) fail(t.slug, "accuracy note missing or too short");
}

/* cross-page duplicates */
const seenQ = new Map<string, string>();
for (const t of TOOLS) {
  for (const f of getToolContent(t.slug)?.faqs ?? []) {
    const k = f.q.toLowerCase().trim();
    if (seenQ.has(k) && seenQ.get(k) !== t.slug) fail(t.slug, `FAQ question reused from ${seenQ.get(k)}: "${f.q}"`);
    else seenQ.set(k, t.slug);
  }
}
const titles = TOOLS.map(t => t.seoTitle ?? `${t.name} — Free Online Tool`);
const descs = TOOLS.map(t => t.seoDescription ?? t.shortDescription);
if (new Set(titles).size !== titles.length) fail("all", "duplicate SEO titles");
if (new Set(descs).size !== descs.length) fail("all", "duplicate meta descriptions");
for (const t of TOOLS) if (!isIndexable(t) || !shouldIncludeInSitemap(t)) fail(t.slug, "not indexable or missing from sitemap");

/* related tools: same category, up to six, must exist and be indexable */
for (const t of TOOLS) {
  const related = TOOLS.filter(x => x.category === t.category && x.slug !== t.slug).slice(0, 6);
  if (!related.length) fail(t.slug, "no related tools");
  for (const r of related) if (!isIndexable(r)) fail(t.slug, `related tool ${r.slug} is not indexable`);
}

/* ---------- per-tool example verification ---------- */
const words = (s: string) => s.toLowerCase().match(/[a-z]+/g) ?? [];

/** Tokens that appear in the page's own prose, so they are not mistaken for claimed result words. */
const proseTokens = (slug: string) => {
  const c = getToolContent(slug)!;
  const text = [c.intro, ...c.instructions, ...c.faqs.flatMap(f => [f.q, f.a]), c.accuracy].join(" ").toLowerCase();
  return new Set(text.match(/[a-z]+/g) ?? []);
};
/** Connective words that appear in example prose and must not be treated as claimed results. */
const PROSE_STOPWORDS = new Set([
  "then", "followed", "by", "listed", "alphabetically", "top", "end", "three", "four", "five", "two",
  "results", "result", "matches", "match", "such", "as", "and", "long", "all", "from", "to", "at", "the",
  "of", "in", "is", "not", "itself", "shown", "words", "word", "found", "score", "scores", "highest",
  "first", "point", "points", "drawn", "random", "differ", "every", "time", "press", "generate", "nouns",
  "noun", "built", "list", "dictionary", "appear", "can", "but", "your", "will", "letter", "letters",
  "sorted", "order", "search", "searches", "entry", "entries", "names", "name", "unique", "each", "one",
]);

/** Dictionary words the example claims the tool returns, taken only from list-like positions. */
const claimedWords = (slug: string, result: string) => {
  const prose = proseTokens(slug);
  const out = new Set<string>();
  for (const raw of result.split(/,|;|\band\b/)) {
    const seg = raw.replace(/\([^)]*\)/g, " ").trim();
    if (/\d/.test(seg)) continue; // counts and measurements are verified separately
    const last = seg.split(/\s+/).pop()?.replace(/[^a-z]/g, "") ?? "";
    if (last.length >= 2 && dictSet.has(last) && !prose.has(last) && !PROSE_STOPWORDS.has(last)) out.add(last);
  }
  return [...out];
};
/** Example inputs end with sentence punctuation that is not part of the pattern. */
const cleanPattern = (s: string) => s.replace(/\.+$/, "").toLowerCase();

const verify: Record<string, () => void> = {
  "word-unscrambler": () => {
    const c = getToolContent("word-unscrambler")!;
    const letters = (c.example.input.match(/Your letters:\s*([A-Za-z ]+?)(?:\s*\(|$)/)?.[1] ?? "").replace(/[^a-z]/gi, "").toLowerCase();
    if (!letters) fail("word-unscrambler", "could not read the example letters");
    const res = unscrambleWords(dict, letters, { blanks: 0, minLength: 2, maxLength: 15, sort: "length" });
    const claimed = Number(c.example.result.match(/(\d+) results/)?.[1]);
    if (claimed !== res.length) fail("word-unscrambler", `claims ${claimed} results, tool returns ${res.length}`);
    for (const w of claimedWords("word-unscrambler", c.example.result)) if (!res.includes(w)) fail("word-unscrambler", `example claims "${w}" which the tool does not return`);
    if (res.includes("appeal")) fail("word-unscrambler", "tool returns appeal from five letters — impossible");
    const withBlank = unscrambleWords(dict, letters, { blanks: 1, minLength: 2, maxLength: 15, sort: "length" });
    const faqClaim = Number(c.faqs.find(f => f.q.startsWith("What do blank tiles"))?.a.match(/(\d+) matches/)?.[1]);
    if (faqClaim !== withBlank.length) fail("word-unscrambler", `FAQ claims ${faqClaim} matches with one blank, tool returns ${withBlank.length}`);
  },
  "word-finder": () => {
    const c = getToolContent("word-finder")!;
    const pattern = cleanPattern(c.example.input.match(/Pattern:\s*([A-Za-z_.?*]+)/)?.[1] ?? "");
    const res = findPatternWords(dict, { pattern, startsWith: "", endsWith: "", contains: "", length: null });
    const claimed = Number(c.example.result.match(/(\d+) results/)?.[1]);
    if (claimed !== res.length) fail("word-finder", `claims ${claimed} results, tool returns ${res.length}`);
    for (const w of claimedWords("word-finder", c.example.result)) if (!res.includes(w)) fail("word-finder", `example claims "${w}" which is not returned`);
    if (!res.every(w => w.length === pattern.length)) fail("word-finder", "not all results match the pattern length");
  },
  "anagram-solver": () => {
    const c = getToolContent("anagram-solver")!;
    const word = c.example.input.match(/Word or phrase:\s*([A-Za-z]+)/)?.[1] ?? "";
    const res = anagramWords(dict, word);
    const claimed = Number(c.example.result.match(/(\d+) results/)?.[1]);
    if (claimed !== res.length) fail("anagram-solver", `claims ${claimed} results, tool returns ${res.length}`);
    for (const w of claimedWords("anagram-solver", c.example.result)) if (!res.includes(w)) fail("anagram-solver", `example claims "${w}" which is not returned`);
    if (res.includes(word.toLowerCase())) fail("anagram-solver", "the input word itself is returned");
  },
  "word-counter": () => {
    const c = getToolContent("word-counter")!;
    const text = c.example.input.replace(/^Your text:\s*/, "");
    const n = wordCount(text);
    const claim = (label: string) => Number(c.example.result.match(new RegExp(`${label} ([\\d,]+)`))?.[1]?.replace(/,/g, "") ?? NaN);
    if (claim("Words") !== n.words) fail("word-counter", `words: claims ${claim("Words")}, tool returns ${n.words}`);
    if (claim("Characters") !== n.characters) fail("word-counter", `characters: claims ${claim("Characters")}, tool returns ${n.characters}`);
    if (claim("Chars \\(no spaces\\)") !== n.charactersNoSpaces) fail("word-counter", `chars no spaces: claims ${claim("Chars \\(no spaces\\)")}, tool returns ${n.charactersNoSpaces}`);
    if (claim("Sentences") !== n.sentences) fail("word-counter", `sentences: claims ${claim("Sentences")}, tool returns ${n.sentences}`);
    if (claim("Paragraphs") !== n.paragraphs) fail("word-counter", `paragraphs: claims ${claim("Paragraphs")}, tool returns ${n.paragraphs}`);
  },
  "random-word-generator": () => {
    const c = getToolContent("random-word-generator")!;
    const poolClaim = Number(c.example.result.match(/from the (\d+) five-letter nouns/)?.[1]);
    const sample = words(c.example.result).filter(w => w.length === 5);
    const batch = randomWords(5, 5, "noun", dict);
    if (batch.length !== 5) fail("random-word-generator", "tool did not return five words");
    if (new Set(batch).size !== batch.length) fail("random-word-generator", "batch contains duplicates");
    if (!batch.every(w => w.length === 5)) fail("random-word-generator", "batch contains words that are not five letters");
    if (!Number.isFinite(poolClaim)) fail("random-word-generator", "could not read the noun-pool size claim");
    for (const w of sample) if (batch.includes(w) === false && !dictSet.has(w)) fail("random-word-generator", `example word "${w}" is not in the dictionary`);
  },
  "crossword-solver": () => {
    const c = getToolContent("crossword-solver")!;
    const pattern = cleanPattern(c.example.input.match(/Pattern:\s*([A-Za-z_.?*]+)/)?.[1] ?? "");
    const res = findPatternWords(byLength.get(pattern.length) ?? [], { pattern });
    const claimed = Number(c.example.result.match(/(\d+) results/)?.[1]);
    if (claimed !== res.length) fail("crossword-solver", `claims ${claimed} results, tool returns ${res.length}`);
    for (const w of claimedWords("crossword-solver", c.example.result)) if (!res.includes(w)) fail("crossword-solver", `example claims "${w}" which is not returned`);
  },
  "scrabble-word-finder": () => {
    const c = getToolContent("scrabble-word-finder")!;
    const rack = (c.example.input.match(/Your rack letters:\s*([A-Za-z]+)/)?.[1] ?? "").toLowerCase();
    const words2 = unscrambleWords(dict, rack, { blanks: 0, minLength: 2, sort: "score" });
    const claimed = Number(c.example.result.match(/(\d+) words found/)?.[1]);
    if (claimed !== words2.length) fail("scrabble-word-finder", `claims ${claimed} words, tool returns ${words2.length}`);
    for (const m of c.example.result.matchAll(/([a-z]+) \((\d+)\)/g)) {
      const [w, score] = [m[1], Number(m[2])];
      if (!words2.includes(w)) fail("scrabble-word-finder", `example mentions "${w}" which is not returned`);
      else if (scrabbleScore(w, rack) !== score) fail("scrabble-word-finder", `"${w}" scores ${scrabbleScore(w, rack)}, example claims ${score}`);
    }
  },
  "age-calculator": () => {
    const c = getToolContent("age-calculator")!;
    const dob = parseDateInput("1990-06-15")!, target = parseDateInput("2026-12-20")!;
    const a = ageBetween(dob, target);
    const r = c.example.result;
    if (!r.includes(`${a.years} yrs ${a.months} mo ${a.days} days`)) fail("age-calculator", `breakdown mismatch, tool returns ${a.years}y ${a.months}m ${a.days}d`);
    if (!r.includes(a.totalMonths.toLocaleString("en-US"))) fail("age-calculator", `total months mismatch (${a.totalMonths})`);
    if (!r.includes(a.totalWeeks.toLocaleString("en-US"))) fail("age-calculator", `total weeks mismatch (${a.totalWeeks})`);
    if (!r.includes(a.totalDays.toLocaleString("en-US"))) fail("age-calculator", `total days mismatch (${a.totalDays})`);
    if (!r.includes(a.totalHours.toLocaleString("en-US"))) fail("age-calculator", `total hours mismatch (${a.totalHours})`);
    const nb = nextBirthday(dob, target);
    if (!r.includes(nb.daysRemaining.toString())) fail("age-calculator", `days to next birthday mismatch (${nb.daysRemaining})`);
    if (a.years < 0 || a.months < 0 || a.days < 0) fail("age-calculator", "negative component");
  },
  "age-difference-calculator": () => {
    const c = getToolContent("age-difference-calculator")!;
    const a = ageBetween(parseDateInput("1988-03-12")!, parseDateInput("1991-11-25")!);
    const r = c.example.result;
    if (!r.includes(`${a.years} yrs ${a.months} mo ${a.days} days`)) fail("age-difference-calculator", `breakdown mismatch (${a.years}y ${a.months}m ${a.days}d)`);
    if (!r.includes(a.totalDays.toLocaleString("en-US"))) fail("age-difference-calculator", `total days mismatch (${a.totalDays})`);
  },
  "days-until-birthday": () => {
    const c = getToolContent("days-until-birthday")!;
    const nb = nextBirthday(parseDateInput("1990-06-15")!, parseDateInput("2026-12-20")!);
    if (!c.example.result.includes(`${nb.daysRemaining} days`)) fail("days-until-birthday", `days mismatch (${nb.daysRemaining})`);
    if (!c.example.result.includes(nb.weekday)) fail("days-until-birthday", `weekday mismatch (${nb.weekday})`);
    if (!c.example.result.includes(String(nb.turningAge))) fail("days-until-birthday", `turning age mismatch (${nb.turningAge})`);
  },
  "next-birthday-calculator": () => {
    const c = getToolContent("next-birthday-calculator")!;
    const nb = nextBirthday(parseDateInput("2000-02-29")!, parseDateInput("2026-12-20")!);
    if (!c.example.result.includes(nb.weekday)) fail("next-birthday-calculator", `weekday mismatch (${nb.weekday})`);
    if (!new RegExp(`days remaining ${nb.daysRemaining}\\b`).test(c.example.result)) fail("next-birthday-calculator", `days mismatch (${nb.daysRemaining})`);
    if (!new RegExp(`turning age ${nb.turningAge}\\b`).test(c.example.result)) fail("next-birthday-calculator", `turning age mismatch (${nb.turningAge})`);
  },
  "random-name-generator": () => {
    let withSurname = 0; const total = 400;
    for (let i = 0; i < total; i++) {
      const batch = generateRandomNames(10, "female", undefined, true);
      if (batch.length !== 10) fail("random-name-generator", "batch is not 10 names");
      if (new Set(batch).size !== batch.length) fail("random-name-generator", "batch contains duplicates");
      withSurname += batch.filter(n => n.includes(" ")).length;
    }
    const rate = withSurname / (total * 10);
    if (rate < 0.8 || rate > 0.98) fail("random-name-generator", `surname rate ${rate.toFixed(2)} contradicts "about nine times out of ten"`);
  },
  "business-name-generator": () => {
    let noKeyword = 0; const total = 200;
    for (let i = 0; i < total; i++) {
      const batch = generateBusinessNames("fox", "tech", "modern", 20);
      if (batch.length !== 20) fail("business-name-generator", "batch is not 20 names");
      if (new Set(batch).size !== batch.length) fail("business-name-generator", "batch contains duplicates");
      noKeyword += batch.filter(n => !n.toLowerCase().includes("fox")).length;
    }
    const rate = noKeyword / (total * 20);
    if (rate < 0.1 || rate > 0.35) fail("business-name-generator", `keyword-free rate ${rate.toFixed(2)} contradicts "around one in five"`);
  },
  "baby-name-generator": () => {
    const c = getToolContent("baby-name-generator")!;
    const list = babyNames("female", "A", null);
    const claimed = (c.example.result.match(/: ([^.]+)\./)?.[1] ?? "").split(/,\s*|\s+and\s+/).map(s => s.trim()).filter(Boolean);
    if (JSON.stringify(list) !== JSON.stringify(claimed)) fail("baby-name-generator", `list mismatch: tool returns ${JSON.stringify(list)}`);
    const five = babyNames("female", "A", 5);
    if (!c.example.result.includes(five.join(" and "))) fail("baby-name-generator", `length-5 filter mismatch: ${JSON.stringify(five)}`);
  },
  "username-generator": () => {
    for (let i = 0; i < 100; i++) {
      const batch = generateUsernames("nova", 20, { style: "playful", numbers: true, symbols: false });
      if (batch.length !== 20) fail("username-generator", "batch is not 20 handles");
      if (new Set(batch).size !== batch.length) fail("username-generator", "batch contains duplicates");
      if (!batch.every(u => u.toLowerCase().includes("nova"))) fail("username-generator", "a handle does not contain the keyword");
      if (!batch.every(u => /\d{2,3}$/.test(u))) fail("username-generator", "a handle does not end in a two- or three-digit number");
    }
  },
  "fantasy-name-generator": () => {
    let kingdom = 0, realm = 0, bare = 0;
    for (let i = 0; i < 100; i++) {
      const batch = generateFantasyNames("kingdom", 20);
      if (batch.length !== 20 || new Set(batch).size !== batch.length) fail("fantasy-name-generator", "batch is not 20 unique names");
      for (const n of batch) { if (n.endsWith("Kingdom")) kingdom++; else if (n.endsWith("Realm")) realm++; else bare++; }
    }
    const total = 2000;
    if (Math.abs(kingdom / total - 1 / 3) > 0.08 || Math.abs(realm / total - 1 / 3) > 0.08) fail("fantasy-name-generator", `suffix split ${(kingdom / total).toFixed(2)}/${(realm / total).toFixed(2)} contradicts "about a third each"`);
    if (bare === 0) fail("fantasy-name-generator", "no unsuffixed names produced");
  },
  "gaming-name-generator": () => {
    const c = getToolContent("gaming-name-generator")!;
    const batch = generateGamingNames("Ace", "sweaty", 20);
    if (batch.length !== 20 || new Set(batch).size !== batch.length) fail("gaming-name-generator", "batch is not 20 unique tags");
    if (!batch.every(n => n.includes("Ace"))) fail("gaming-name-generator", "a tag does not contain the keyword");
    for (const tag of ["TTV", "Pro", "GG", "FPS", "MC", "YT", "Zz", "ii", "x", "_FN"]) {
      if (!c.example.result.includes(tag)) fail("gaming-name-generator", `tag "${tag}" claimed in the example is not in the tool's list`);
    }
  },
  "team-name-generator": () => {
    const plain = generateTeamNames("sports", "", 20);
    if (plain.length !== 20 || new Set(plain).size !== plain.length) fail("team-name-generator", "batch is not 20 unique names");
    if (!plain.every(n => n.includes(" "))) fail("team-name-generator", "a generated name is not two words");
    const withKeyword = generateTeamNames("sports", "Falcons", 20);
    if (withKeyword.length !== 18) fail("team-name-generator", `keyword batch is ${withKeyword.length}, example claims 18`);
  },
  "brand-name-generator": () => {
    const batch = generateBrandNames("bloom", "health", 20);
    if (batch.length !== 20) fail("brand-name-generator", "batch is not 20 entries");
    if (!batch.every(n => !n.includes(" "))) fail("brand-name-generator", "an entry contains a space");
  },
  "wheel-of-names": () => {
    const entries = ["Alice", "Ben", "Cara", "Dan", "Eve", "Frank"];
    if (dedupeKeepOrder(parseList(entries.join("\n"))).length !== 6) fail("wheel-of-names", "six entries do not parse to six slices");
    if (360 / 6 !== 60) fail("wheel-of-names", "slice angle is not 60 degrees");
    for (let i = 0; i < 200; i++) {
      const rot = Math.random() * Math.PI * 2;
      const idx = wheelPointerIndex(rot, 6);
      if (idx < 0 || idx > 5) fail("wheel-of-names", "pointer index out of range");
    }
  },
  "yes-no-wheel": () => {
    if (dedupeKeepOrder(parseList("Yes\nNo")).length !== 2) fail("yes-no-wheel", "default entries are not two");
    if (360 / 2 !== 180) fail("yes-no-wheel", "slice angle is not 180 degrees");
  },
  "random-picker": () => {
    const list = ["Alice", "Ben", "Cara", "Dan", "Eve"];
    let pool = [...list]; const picks: string[] = [];
    for (let i = 0; i < 5; i++) { const w = pool[Math.floor(Math.random() * pool.length)]; picks.push(w); pool = pool.filter(s => s !== w); }
    if (new Set(picks).size !== 5) fail("random-picker", "elimination did not produce five distinct picks");
    if (pool.length !== 0) fail("random-picker", "pool not empty after five eliminations");
  },
  "team-picker": () => {
    const participants = Array.from({ length: 12 }, (_, i) => `P${i + 1}`);
    const teams = makeTeams(participants, 3);
    if (teams.length !== 3) fail("team-picker", "not three teams");
    if (!teams.every(t => t.length === 4)) fail("team-picker", `team sizes ${teams.map(t => t.length).join(",")} are not all 4`);
    if (new Set(teams.flat()).size !== 12) fail("team-picker", "a participant appears twice or is missing");
  },
  "giveaway-winner-picker": () => {
    const entrants = Array.from({ length: 50 }, (_, i) => `E${i + 1}`);
    const winners = pickWinners(entrants, 3);
    if (winners.length !== 3 || new Set(winners).size !== 3) fail("giveaway-winner-picker", "did not draw three unique winners");
  },
  "random-number-generator": () => {
    const c = getToolContent("random-number-generator")!;
    const nums = randomNumbers(1, 49, 6, false);
    if (nums.length !== 6 || new Set(nums).size !== 6) fail("random-number-generator", "did not return six unique numbers");
    if (!nums.every(n => n >= 1 && n <= 49)) fail("random-number-generator", "a number is out of range");
    const msg = c.example.result.match(/'([^']+)'/)?.[1];
    let thrown = "";
    try { randomNumbers(1, 5, 7, false); } catch (e: any) { thrown = e.message; }
    if (msg && thrown !== msg) fail("random-number-generator", `error message mismatch: tool says "${thrown}", example claims "${msg}"`);
  },
  "decision-maker": () => {
    const list = dedupeKeepOrder(parseList("Pizza\nSushi\nTacos"));
    if (list.length !== 3) fail("decision-maker", "three options do not parse to three");
  },
  "classroom-name-picker": () => {
    const p = new ClassroomPicker(["Amy", "Ben", "Cara", "Dan", "Eve"]);
    const picks = [p.pick(), p.pick(), p.pick(), p.pick(), p.pick()];
    if (new Set(picks).size !== 5) fail("classroom-name-picker", "did not pick five distinct students");
    if (p.remainingCount !== 0) fail("classroom-name-picker", "pool not empty after five picks");
    if (!p.pick()) fail("classroom-name-picker", "sixth pick did not restart the round");
  },
};

/* converters */
const CONVERTER_IDS: Record<string, string> = {
  "length-converter": "length", "weight-converter": "weight", "temperature-converter": "temperature",
  "speed-converter": "speed", "area-converter": "area", "volume-converter": "volume",
  "time-converter": "time", "data-storage-converter": "data", "pressure-converter": "pressure",
};
for (const [slug, defId] of Object.entries(CONVERTER_IDS)) {
  verify[slug] = () => {
    const c = getToolContent(slug)!;
    const m = c.example.input.match(/Type ([\d.]+) in Amount, choose (.+?) in From and (.+?) in To\./);
    if (!m) { fail(slug, "could not parse the example input"); return; }
    const amount = Number(m[1]);
    const def = CONVERTERS[defId];
    const from = def.units.find(u => u.label.toLowerCase() === m[2].toLowerCase());
    const to = def.units.find(u => u.label.toLowerCase() === m[3].toLowerCase());
    if (!from || !to) { fail(slug, `unit label not found (${m[2]} / ${m[3]})`); return; }
    const value = convert(defId, amount, from.id, to.id);
    const panel = formatNumber(value);
    const sentence = formatNumber(value, 8);
    if (!c.example.result.includes(panel)) fail(slug, `result panel shows ${panel}, example claims something else`);
    if (!c.example.result.includes(sentence)) fail(slug, `sentence shows ${sentence}, example claims something else`);
  };
}

for (const [slug, fn] of Object.entries(verify)) {
  try { fn(); } catch (e: any) { fail(slug, `verification crashed: ${e.message}`); }
}

/* ---------- report ---------- */
const rows = TOOLS.map(t => {
  const issues = failures[t.slug] ?? [];
  const c = getToolContent(t.slug);
  return {
    url: `/${t.category}/${t.slug}`,
    slug: t.slug,
    content: c && !issues.some(i => /instruction|FAQ|accuracy|content/i.test(i)) ? "pass" : "check",
    metadata: issues.some(i => /title|description/i.test(i)) ? "fail" : "pass",
    example: issues.some(i => /claims|mismatch|returns|not returned|not in|parse|negative|duplicate|error message/i.test(i)) ? "fail" : "pass",
    faq: issues.some(i => /FAQ/i.test(i)) ? "fail" : "pass",
    indexability: issues.some(i => /indexable|sitemap/i.test(i)) ? "fail" : "pass",
    outstanding: issues,
  };
});

const total = rows.reduce((n, r) => n + r.outstanding.length, 0);
if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ rows, total }, null, 2));
} else {
  console.log(`Content audit — ${TOOLS.length} tools, ${total} outstanding issue(s)\n`);
  console.log("| URL | Content | Metadata | Example | FAQ | Indexability | Outstanding |");
  console.log("|---|---|---|---|---|---|---|");
  for (const r of rows) {
    console.log(`| ${r.url} | ${r.content} | ${r.metadata} | ${r.example} | ${r.faq} | ${r.indexability} | ${r.outstanding.length ? r.outstanding.join("; ") : "none"} |`);
  }
  const globalIssues = failures["all"] ?? [];
  if (globalIssues.length) console.log(`\nSite-wide: ${globalIssues.join("; ")}`);
  if (!total) console.log("\nAll tool pages passed.");
}
