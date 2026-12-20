import { seoFor, type ToolSeo } from "./seo";
import { getToolContent, type ToolExample } from "./tool-content";

export interface CategoryDef { slug: string; name: string; short: string; description: string; icon?: string; active?: boolean; }
export const CATEGORIES: CategoryDef[] = [
  { slug: "word-tools", name: "Word Tools", short: "Unscramble, count, find and solve words.", description: "Free word tools for games, writing and puzzles — unscramblers, finders, solvers and counters powered by a real bundled dictionary." },
  { slug: "age-calculators", name: "Age Calculators", short: "Calculate ages and birthdays exactly.", description: "Accurate date-of-birth calculators that handle leap years and month lengths correctly — no dividing by 365." },
  { slug: "name-generators", name: "Name Generators", short: "Names for people, brands, games and more.", description: "Rule-based name generators using curated local datasets — people, babies, businesses, usernames, fantasy worlds and teams." },
  { slug: "random-wheels", name: "Random Wheels & Pickers", short: "Spin, pick and decide fairly at random.", description: "Spinning wheels, random pickers and decision tools using cryptographically secure randomness in your browser." },
  { slug: "unit-converters", name: "Unit Converters", short: "Length, weight, temperature and more.", description: "Instant, mathematically correct unit converters with formulas and common examples shown for every tool." },
];
export const categoryBySlug = (slug: string) => CATEGORIES.find(c => c.slug === slug);

export interface ToolDef {
  slug: string; category: string; name: string; shortDescription: string; fullDescription: string;
  keywords: string[]; popular?: boolean; featured?: boolean; order: number;
  active?: boolean; seoTitle?: string; seoDescription?: string;
  instructions: string[]; example: ToolExample; faqs: { q: string; a: string }[];
  /** Tool-specific accuracy information and honest limitations (admin-editable). */
  accuracy: string;
  /** Keyword targeting + original explanatory content (admin-editable). */
  seo: ToolSeo;
  /** Indexing controls (admin-editable). */
  noIndex?: boolean; canonicalOverride?: string; sitemapInclude?: boolean; unavailable?: boolean; faqSchema?: boolean;
}
function faqs(name: string, extra?: string): { q: string; a: string }[] {
  return [
    { q: `Is the ${name} free to use?`, a: `Yes. The ${name} is completely free, requires no registration, and runs in your browser.` },
    { q: `Does the ${name} work on mobile?`, a: "Yes — DailyTools tools are responsive and work on phones, tablets and desktop computers." },
    { q: `Is my data private when using the ${name}?`, a: "What you type is processed in your browser and is never sent to our servers. DailyTools does record anonymous aggregate usage counts for this tool, and optional analytics and advertising cookies may load after you consent." },
    ...(extra ? [{ q: `How does the ${name} work?`, a: extra }] : []),
  ];
}
type Raw = [string, string, string, string, string, string, boolean?]; // slug, cat, name, short, keywords(csv), example, popular
const RAW: Raw[] = [
  // Word tools
  ["word-unscrambler","word-tools","Word Unscrambler","Find every dictionary word you can make from scrambled letters.","unscramble letters, scrambled letters, anagram letters, jumble solver, word from letters","Type the letters A E L P P and press Find — you will see APPLE, APPEAL, PLEA and more.",true],
  ["word-finder","word-tools","Word Finder","Find words by pattern, prefix, suffix and length.","word finder, pattern search, starts with, ends with, contains letters, word pattern","Pattern A__E with length 4 finds dictionary words such as ABLE and AXLE.",false],
  ["anagram-solver","word-tools","Anagram Solver","Rearrange a word or phrase into all valid dictionary anagrams.","anagram solver, anagram finder, rearrange letters, phrase anagram","Enter LISTEN to see ENLIST, SILENT and TINSEL.",false],
  ["word-counter","word-tools","Word Counter","Count words, characters, sentences and reading time live.","word count, character count, count words, reading time, text counter","Paste any paragraph and watch word, sentence and reading-time counts update as you type.",true],
  ["random-word-generator","word-tools","Random Word Generator","Generate random dictionary words by length and part of speech.","random word, random word generator, pick a word, word ideas","Generate 10 nouns of exactly 5 letters for a writing prompt.",false],
  ["crossword-solver","word-tools","Crossword Solver","Fill crossword clues using known letters and blanks.","crossword solver, crossword helper, fill blanks, clue solver","Pattern C_T with length 3 finds CAT, COT, CUT and other dictionary words.",false],
  ["scrabble-word-finder","word-tools","Scrabble Word Finder","Find legal Scrabble words and their scores from your rack.","scrabble finder, scrabble helper, word scores, rack solver","Enter letters plus optional blanks to find legal plays, each with its standard English Scrabble score.",false],
  // Age
  ["age-calculator","age-calculators","Age Calculator","Exact age in years, months, days, weeks and hours.","age calculator, how old am i, birth date age, exact age, age in days","Born 15 June 1990? On 15 June 2026 this tool shows exactly 36 years, plus total days and hours lived.",true],
  ["age-difference-calculator","age-calculators","Age Difference Calculator","The exact gap between two dates of birth.","age difference, age gap, difference between birthdates, sibling age gap","Compare 1 Jan 2000 and 1 Jan 2010: exactly 10 years apart.",false],
  ["days-until-birthday","age-calculators","Days Until Birthday","How many days remain until your next birthday.","days until birthday, birthday countdown, next birthday in days, birthday in how many days","If your birthday was yesterday, the countdown points to next year's birthday.",false],
  ["next-birthday-calculator","age-calculators","Next Birthday Calculator","Your next birthday date, weekday and the age you will turn.","next birthday, when is my next birthday, birthday weekday, turning age","Born 29 Feb 2000: in non-leap years the birthday is observed on 1 March (our stated policy).",false],
  // Names
  ["random-name-generator","name-generators","Random Name Generator","Generate random full names by gender and cultural style.","random name, name generator, random person name, fake name generator","Generate 10 female names in one click, then copy your favourites.",true],
  ["business-name-generator","name-generators","Business Name Generator","Business name ideas from your keyword and industry.","business names, company name ideas, startup names, brandable names","Keyword 'fox' in Tech often yields patterns like FoxLabs-style combinations — no domain availability is claimed.",false],
  ["baby-name-generator","name-generators","Baby Name Generator","Browse and save favourite baby names, boy, girl and unisex.","baby names, boy names, girl names, unisex names, names for baby","Filter girl names starting with 'A' and save favourites in your browser.",false],
  ["username-generator","name-generators","Username Generator","Available-style usernames from a keyword, in several styles.","username generator, gamertag ideas, unique username, handle generator","Keyword 'nova' with numbers produces handles like nova482-style variants.",false],
  ["fantasy-name-generator","name-generators","Fantasy Name Generator","Character, kingdom, city and magical fantasy names.","fantasy names, elf names, kingdom names, magical names, fantasy character","Pick 'Kingdom' to generate place names for your worldbuilding.",false],
  ["gaming-name-generator","name-generators","Gaming Name Generator","Gaming names and gamertags in clean, clan and sweaty styles.","gaming names, gamertag generator, pro gamer name, clan tag","Style 'Sweaty' wraps your keyword with tags like xX…Xx-inspired suffixes.",false],
  ["team-name-generator","name-generators","Team Name Generator","Creative team names for sport, school and work.","team names, sports team names, school team names, fun team names","Sports context with no keyword yields names like Mighty Falcons.",false],
  ["brand-name-generator","name-generators","Brand Name Generator","Short, brandable one-word name ideas from a keyword.","brand names, brandable name ideas, product names, naming ideas","Keyword 'bloom' in Health yields compact brand-style combinations.",false],
  // Wheels
  ["wheel-of-names","random-wheels","Wheel of Names","Add names, spin the wheel and pick a fair winner.","wheel of names, spinning wheel, random winner wheel, name picker wheel, spin wheel","Add Alice, Ben, Cara and Dan — spin and the pointer winner is highlighted, with a sound-free option available.",true],
  ["yes-no-wheel","random-wheels","Yes or No Wheel","Spin between Yes and No to decide.","yes or no wheel, decision wheel, yes no spinner, coin flip alternative","Default choices are Yes and No; edit them to anything before spinning.",false],
  ["random-picker","random-wheels","Random Picker","Pick one random name from your list, fairly.","random picker, pick a random name, random chooser, winner picker","Paste a class list and pick one student at random — the pick uses secure randomness.",false],
  ["team-picker","random-wheels","Team Picker","Split a list into balanced random teams.","team picker, random teams, group maker, split into teams","Enter 12 names and 3 teams — each person appears exactly once.",false],
  ["giveaway-winner-picker","random-wheels","Giveaway Winner Picker","Draw one or more unique giveaway winners.","giveaway picker, winner generator, draw winners, raffle picker","Choose 3 winners from 50 entries — duplicates are prevented.",false],
  ["random-number-generator","random-wheels","Random Number Generator","Generate random integers with or without duplicates.","random number generator, random numbers, dice alternative, lottery numbers","Min 1, max 49, count 6, no duplicates — a classic lotto draw.",false],
  ["decision-maker","random-wheels","Decision Maker","Can't decide? Let a fair random pick choose for you.","decision maker, choose for me, random decision, decision picker","List Pizza, Sushi, Tacos — the tool selects one at random.",false],
  ["classroom-name-picker","random-wheels","Classroom Name Picker","Pick students without repeats until everyone has had a turn.","classroom picker, student picker, teacher name picker, no repeat picker","After every student is picked once, the pool resets automatically.",false],
  // Converters
  ["length-converter","unit-converters","Length Converter","Convert mm, cm, m, km, inches, feet, yards and miles.","length converter, inches to cm, feet to metres, miles to km, mm to inches","Convert 5 feet to centimetres instantly — 152.4 cm.",true],
  ["weight-converter","unit-converters","Weight Converter","Convert mg, g, kg, tonnes, ounces, pounds and stones.","weight converter, kg to lbs, stones to kg, grams to ounces, lb to kg","70 kg is about 11 stones — see it instantly with the exact factors.",false],
  ["temperature-converter","unit-converters","Temperature Converter","Convert Celsius, Fahrenheit and Kelvin correctly.","temperature converter, celsius to fahrenheit, fahrenheit to celsius, kelvin converter","100 °C is exactly 212 °F; 0 °C is 273.15 K.",false],
  ["speed-converter","unit-converters","Speed Converter","Convert m/s, km/h, mph, knots and ft/s.","speed converter, mph to kmh, knots to mph, ms to kmh","100 km/h equals about 62.14 mph.",false],
  ["area-converter","unit-converters","Area Converter","Convert square units, hectares and acres.","area converter, acres to hectares, square feet to square metres, ha to acre","1 hectare equals about 2.471 acres.",false],
  ["volume-converter","unit-converters","Volume Converter","Convert litres, gallons, cups and spoon measures.","volume converter, litres to gallons, ml to cups, us gallon to litre","US and Imperial gallons are kept distinct — 1 US gal = 3.785 L, 1 Imperial gal = 4.546 L.",false],
  ["time-converter","unit-converters","Time Converter","Convert ms, seconds, minutes, hours, days, weeks, months and years.","time converter, hours to minutes, days to seconds, weeks to days","Months/years use stated Gregorian-average approximations (see the tool note).",false],
  ["data-storage-converter","unit-converters","Data Storage Converter","Convert bits, bytes and SI (KB) vs IEC (KiB) storage units.","data converter, mb to gb, kibibytes, bytes to bits, storage converter","1 GiB = 1024 MiB, while 1 GB = 1000 MB — both shown, never confused.",false],
  ["pressure-converter","unit-converters","Pressure Converter","Convert Pa, kPa, bar, atm, PSI and mmHg.","pressure converter, psi to bar, atm to pa, mmhg to kpa, atmosphere converter","1 atm = 101325 Pa exactly = 760 mmHg.",false],
];
/**
 * Builds a unique meta description from the tool's own introductory copy.
 * Sentences are joined until the description is long enough to be useful in search results,
 * then trimmed at a word boundary so it never exceeds the ~160 character display limit.
 */
export function metaDescriptionFrom(intro: string, fallback: string): string {
  const sentences = intro.split(/(?<=[.!?])\s+/).filter(Boolean);
  const trim = (s: string) => {
    const cut = s.slice(0, 155);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 60 ? cut.slice(0, lastSpace) : cut).replace(/[,;:]$/, "") + "…";
  };
  let text = "";
  let i = 0;
  for (; i < sentences.length; i++) {
    const next = text ? `${text} ${sentences[i]}` : sentences[i];
    if (next.length > 158) break;
    text = next;
    if (text.length >= 110) break;
  }
  // The opening sentence alone can be too long for a meta description — trim it rather than
  // falling back to the much shorter card description.
  if (!text) return trim(sentences[0] ?? fallback);
  // Still too short to be useful on its own: extend with the next sentence, trimmed to fit.
  if (text.length < 60 && i < sentences.length) return trim(`${text} ${sentences[i]}`);
  return text;
}

export const TOOLS: ToolDef[] = RAW.map((r, i) => {
  const [slug, category, name, short, keywords, legacyExample, popular] = r;
  const cat = categoryBySlug(category)!;
  const kw = keywords.split(",").map(s => s.trim());
  const content = getToolContent(slug);
  const intro = content?.intro ?? `${short} Free to use in your browser, with no sign-up.`;
  return {
    slug, category, name, order: i + 1,
    shortDescription: short,
    // Unique introductory copy; falls back to a neutral line only if content is missing.
    fullDescription: intro,
    keywords: kw,
    popular: !!popular, featured: !!popular,
    seo: seoFor(slug, name, short, kw),
    sitemapInclude: true,
    seoTitle: `${name} — Free Online Tool`,
    seoDescription: metaDescriptionFrom(intro, short),
    instructions: content?.instructions ?? [`Open the ${name} above and enter your input.`, "Adjust the options as needed.", "Read the result and copy it if useful."],
    example: content?.example ?? { input: short, result: legacyExample },
    faqs: content?.faqs ?? faqs(name),
    accuracy: content?.accuracy ?? "",
    // Every tool now ships genuine, unique FAQs, so FAQPage structured data is accurate by default.
    faqSchema: true,
  };
});
export const toolBySlug = (category: string, slug: string) => TOOLS.find(t => t.category === category && t.slug === slug);
export const toolsInCategory = (category: string) => TOOLS.filter(t => t.category === category).sort((a, b) => a.order - b.order);
export const POPULAR = TOOLS.filter(t => t.popular);
export const SITE = {
  name: "DailyTools",
  tagline: "Everyday tools. One simple destination.",
  description: "Free online tools to calculate your age, unscramble words, generate creative names, spin random wheels and convert units. Fast, free and no sign-up — your inputs stay in your browser.",
};
export const HOME_FAQS = [
  { q: "Is DailyTools really free?", a: "Yes. Every tool is free to use with no registration. DailyTools is supported by advertising, and premium features may be added later without removing the free tools." },
  { q: "Do I need to create an account?", a: "No. All ordinary tools work immediately in your browser — no account, email or payment needed." },
  { q: "Is my information private?", a: "The text, dates and names you enter are processed in your browser and are never sent to our servers. We do record anonymous usage counts (for example how many times a tool was used) and, only with your consent, analytics and advertising cookies. See our Privacy Policy for the full breakdown." },
  { q: "Which devices are supported?", a: "DailyTools works on desktop computers, laptops, tablets, Android phones and iPhones. Layouts adapt automatically to your screen." },
  { q: "How accurate are the tools?", a: "Converters use exact standard conversion factors, age tools use real calendar arithmetic (leap years included), and word tools search a real dictionary. Time-converter months/years use clearly stated averages." },
];
