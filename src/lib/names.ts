import { CULTURE_NAMES, FEMALE_NAMES, MALE_NAMES, UNISEX_NAMES, SURNAMES, ADJECTIVES, NOUNS, VERBS } from "@/data/names";
import { pickSecure, sampleSecure } from "./utils";

export type Gender = "male" | "female" | "unisex" | "any";
function poolFor(gender: Gender, culture?: string): string[] {
  if (culture && CULTURE_NAMES[culture]) {
    const c = CULTURE_NAMES[culture];
    if (gender === "male") return c.male;
    if (gender === "female") return c.female;
    if (gender === "unisex") return [...new Set([...c.male, ...c.female])];
    return [...new Set([...c.male, ...c.female])];
  }
  if (gender === "male") return MALE_NAMES;
  if (gender === "female") return FEMALE_NAMES;
  if (gender === "unisex") return UNISEX_NAMES;
  return [...new Set([...MALE_NAMES, ...FEMALE_NAMES, ...UNISEX_NAMES])];
}
export function generateRandomNames(count: number, gender: Gender, culture?: string, includeSurname = true): string[] {
  const pool = poolFor(gender, culture);
  const surnames = (culture && CULTURE_NAMES[culture]) ? CULTURE_NAMES[culture].surnames : SURNAMES;
  const out: string[] = [];
  const seen = new Set<string>();
  let guard = 0;
  while (out.length < Math.min(count, 100) && guard++ < 500) {
    const first = pickSecure(pool);
    const full = includeSurname && Math.random() < 0.9 ? `${first} ${pickSecure(surnames)}` : first;
    if (!seen.has(full)) { seen.add(full); out.push(full); }
  }
  return out;
}
export function babyNames(gender: "male" | "female" | "unisex", firstLetter?: string, length?: number | null): string[] {
  let pool = gender === "male" ? MALE_NAMES : gender === "female" ? FEMALE_NAMES : UNISEX_NAMES;
  pool = [...new Set(pool)];
  if (firstLetter) pool = pool.filter(n => n.toLowerCase().startsWith(firstLetter.toLowerCase()));
  if (length) pool = pool.filter(n => n.length === length);
  return pool.sort((a, b) => a.localeCompare(b));
}
export function generateUsernames(keyword: string, count: number, opts: { maxLength?: number; numbers?: boolean; symbols?: boolean; style: "clean" | "playful" | "pro" | "gamer" }): string[] {
  const base = (keyword || "user").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 12) || "user";
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const prefixes = ["", "its", "the", "real", "mr", "ms", "hey", "yo"];
  const suffixWords = ["", "ly", "hq", "hub", "lab", "io", "dev", "o", "x", "zz", "ify", "wise", "works", "den", "base"];
  const out = new Set<string>(); let guard = 0;
  while (out.size < count && guard++ < 600) {
    let u = base;
    if (opts.style === "clean") u = base;
    else if (opts.style === "playful") u = `${pickSecure(prefixes)}${base}${pickSecure(suffixWords)}`;
    else if (opts.style === "pro") u = `${base}${pickSecure(["studio","labs","co","group","works","media"])}`;
    else u = `${pickSecure(["x","zz","ii","not","the"])}${cap(base)}${pickSecure(["zz","x","tv","gg","fps","mc"])}`;
    if (opts.numbers) u += String(Math.floor(Math.random() * 900) + 10);
    if (opts.symbols) u += pickSecure(["_",".","-","!","#"]);
    if (opts.maxLength && u.length > opts.maxLength) u = u.slice(0, opts.maxLength);
    out.add(u);
  }
  return [...out];
}
const BIZ_PREFIX: Record<string, string[]> = {
  tech: ["Nova","Pixel","Quantum","Vertex","Apex"], food: ["Golden","Fresh","Rustic","Savory","Urban"], health: ["Vital","Pure","Calm","Bright","Prime"],
  creative: ["Bold","Bright","Clever","Dream","Echo"], finance: ["Prime","Summit","Atlas","North","True"], retail: ["Shop","Trend","Urban","Bright","First"],
  general: ["Bright","Prime","North","First","Blue","True","Great","New"],
};
const BIZ_SUFFIX: Record<string, string[]> = {
  tech: ["Labs","Systems","AI","Cloud","Stack","Works"], food: ["Kitchen","Table","Fork","Bites","House"], health: ["Care","Well","Health","Clinic","Vital"],
  creative: ["Studio","Design","Media","Works","Agency"], finance: ["Capital","Group","Partners","Advisory","Wealth"], retail: ["Store","Shop","Market","Living","Co"],
  general: ["Co","Group","Studio","Works","Partners","Solutions","Collective","House"],
};
const BIZ_PATTERNS = ["{k}{s}", "{p}{k}", "{k} {s}", "{p} {k} {s}", "{k}{m}", "{p}{m}"];
export function generateBusinessNames(keyword: string, industry: string, style: "modern" | "classic" | "playful" | "professional", count: number): string[] {
  const k = (keyword || "Bright").replace(/[^a-zA-Z0-9 ]/g, "").trim() || "Bright";
  const kCap = k.split(/\s+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
  const prefixes = BIZ_PREFIX[industry] ?? BIZ_PREFIX.general;
  const suffixes = style === "classic" ? ["& Co.","Brothers","Company","Group","Partners"] : style === "playful" ? ["Hub","Nest","Pop","Zap","Joy"] : BIZ_SUFFIX[industry] ?? BIZ_SUFFIX.general;
  const middles = ["And","Works","Lab","Hub","Studio","Co","Group"];
  const out = new Set<string>(); let guard = 0;
  while (out.size < count && guard++ < 800) {
    const p = pickSecure(prefixes), s = pickSecure(suffixes), m = pickSecure(middles);
    const pat = pickSecure(BIZ_PATTERNS);
    let name = pat.replace("{k}", k).replace("{p}", p).replace("{s}", s).replace("{m}", m);
    if (!name.includes(" ") && style !== "playful") name = name.replace(kCap, kCap);
    // Title-case single tokens lightly
    out.add(name);
  }
  return [...out];
}
export function generateBrandNames(keyword: string, industry: string, count: number): string[] {
  return generateBusinessNames(keyword, industry, "modern", count).map(n => n.replace(/\s+/g, ""));
}
const FANTASY_SYL: Record<string, string[]> = {
  character: ["ae","ri","th","an","or","il","us","ka","en","dr","as","el","ia","on","ar","is"],
  kingdom: ["dor","mir","thal","gar","ven","nor","ath","ric","land","mere","holm","fell"],
  city: ["port","haven","stead","burg","wick","ton","ford","shire","crest","haven"],
  medieval: ["Ash","Bran","Col","Dor","El","Fen","Gar","Hal","Kel","Lan","Mar","Nor","Os","Per","Ran","Sel","Tor","Wil"],
  magical: ["Ael","Lun","Sol","Nyx","Astra","Lira","Zev","Vesper","Orin","Syl","Thal","Aria"],
};
const FANTASY_END: Record<string, string[]> = {
  character: ["ion","ara","us","is","ek","on","ia","or","ath","il"],
  kingdom: ["dor","ia","land","reach","heim","gard"],
  city: ["haven","burg","ford","stead","wick","ton"],
  medieval: ["win","rick","bert","mund","gar","ton","ford","ley"],
  magical: ["wyn","ara","is","ael","ith","une"],
};
export function generateFantasyNames(type: keyof typeof FANTASY_SYL, count: number): string[] {
  const syls = FANTASY_SYL[type], ends = FANTASY_END[type];
  const out = new Set<string>(); let guard = 0;
  while (out.size < count && guard++ < 800) {
    const n = 2 + Math.floor(Math.random() * 2);
    let name = "";
    for (let i = 0; i < n; i++) name += pickSecure(syls);
    name += pickSecure(ends);
    name = name.charAt(0).toUpperCase() + name.slice(1);
    if (type === "kingdom") name += pickSecure([" Kingdom", " Realm", ""]);
    if (type === "city") name = name;
    out.add(name);
  }
  return [...out];
}
export function generateGamingNames(keyword: string, style: string, count: number): string[] {
  const base = (keyword || "Player").trim() || "Player";
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const tags = ["x","Zz","ii","TTV","FPS","GG","MC","Pro","YT","_FN"];
  const words = ["Shadow","Nova","Viper","Ghost","Blaze","Frost","Storm","Pixel","Rogue","Titan","Venom","Echo"];
  const out = new Set<string>(); let guard = 0;
  while (out.size < count && guard++ < 800) {
    let n: string;
    if (style === "sweaty") n = `${pickSecure(tags)}${cap(base)}${pickSecure(tags)}`;
    else if (style === "clean") n = cap(base);
    else if (style === "clan") n = `${pickSecure(words)}_${cap(base)}`;
    else n = `${pickSecure(words)}${cap(base)}${Math.floor(Math.random() * 99)}`;
    out.add(n);
  }
  return [...out];
}
export function generateTeamNames(context: string, keyword: string, count: number): string[] {
  const animals = ["Wolves","Falcons","Titans","Raptors","Cobras","Badgers","Hawks","Lions","Bears","Foxes","Otters","Ravens"];
  const adjectives = ["Mighty","Swift","Bold","Fiery","Silent","Golden","Iron","Lucky","Wild","Radiant"];
  const schoolWords = ["Champions","Scholars","Stars","Legends","Aces","Pioneers"];
  const out = new Set<string>(); let guard = 0;
  while (out.size < count && guard++ < 800) {
    let n: string;
    const kw = (keyword || "").trim();
    if (kw) n = `${cap(kw)} ${pickSecure([...animals, ...schoolWords])}`;
    else if (context === "school") n = `${pickSecure(adjectives)} ${pickSecure(schoolWords)}`;
    else if (context === "work") n = `${pickSecure(adjectives)} ${pickSecure(["Minds","Builders","Spark","Crew","Unit"])}`;
    else n = `${pickSecure(adjectives)} ${pickSecure(animals)}`;
    out.add(n);
  }
  return [...out];
}
function cap(s: string) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }
export function randomWords(count: number, length: number | null, pos: "any" | "noun" | "verb" | "adjective", dictionary?: string[]): string[] {
  let pool: string[] = [];
  if (pos === "noun") pool = NOUNS.filter(w => /^[a-z]+$/.test(w));
  else if (pos === "verb") pool = VERBS;
  else if (pos === "adjective") pool = ADJECTIVES.filter(w => /^[a-z]+$/.test(w));
  else if (dictionary) pool = dictionary;
  if (length) pool = pool.filter(w => w.length === length);
  if (!pool.length) pool = dictionary ?? NOUNS;
  return sampleSecure([...new Set(pool)], count);
}
export { MALE_NAMES, FEMALE_NAMES, UNISEX_NAMES };
