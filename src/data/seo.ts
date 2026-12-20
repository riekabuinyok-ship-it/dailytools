/**
 * Per-tool SEO configuration: keyword targeting plus original explanatory content.
 * Administrators can override any of these fields from the admin dashboard (stored in PostgreSQL).
 */
export type SearchIntent = "informational" | "transactional" | "navigational" | "commercial";

export interface ToolSeo {
  primaryKeyword: string;
  secondaryKeywords: string[];
  relatedPhrases: string[];
  searchIntent: SearchIntent;
  /** How the tool calculates its results (original, tool-specific copy). */
  how: string;
  /** Who benefits from the tool. */
  who: string;
  /** Honest limitations. */
  limits: string;
}

type Raw = [primary: string, secondary: string[], related: string[], intent: SearchIntent, how: string, who: string, limits: string];

const S: Record<string, Raw> = {
  // Word tools
  "word-unscrambler": ["word unscrambler", ["unscramble letters", "find words from letters", "anagram solver", "word finder"], ["scrambled letters solver", "jumble solver", "words made from letters"], "transactional",
    "Type your letters and the tool searches a bundled dictionary of about 275,000 English words, keeping only the words that can be built from exactly those letters (plus any blank tiles you add). Results can be sorted by length, alphabetically or by Scrabble score.",
    "Players of word games, crossword and puzzle solvers, teachers and writers who need to see every valid word hidden in a set of letters.",
    "The word list is a general English dictionary, not an official tournament word list — check legality for competitive play. Very long inputs are capped at 15 letters."],
  "word-finder": ["word finder", ["word pattern search", "words that start with", "words that end with", "words containing letters"], ["find words by length", "word pattern matcher", "prefix suffix word search"], "transactional",
    "Enter a pattern (use ? or _ for unknown letters), plus optional starts-with, ends-with, contains and length filters. Every dictionary word matching all of your rules is returned.",
    "Crossword and word-game players, writers looking for a specific word, and students practising spelling patterns.",
    "Patterns must match real dictionary entries; the tool never invents words. Results are limited to words of 20 letters or fewer."],
  "anagram-solver": ["anagram solver", ["anagram finder", "rearrange letters", "word anagram generator"], ["phrase anagram solver", "letters rearranged into words", "anagram checker"], "transactional",
    "Spaces, punctuation and letter case are ignored, then the tool finds every dictionary word that uses exactly the same letters. Short inputs can also return two-word anagrams.",
    "Puzzle solvers, crossword setters, writers and anyone curious about the words hidden inside a phrase.",
    "Two-word anagram search is capped and only runs for short inputs to keep results fast."],
  "word-counter": ["word counter", ["character counter", "count words online", "reading time calculator", "sentence counter"], ["words and characters count", "essay word count", "text statistics"], "transactional",
    "Counts update live as you type: words (whitespace-separated), characters with and without spaces, sentences, paragraphs, and estimated reading and speaking times based on 200 and 130 words per minute.",
    "Students, writers, editors, social media managers and anyone with a word or character limit.",
    "Reading and speaking times are averages, not predictions for your audience. Sentence detection uses simple punctuation rules."],
  "random-word-generator": ["random word generator", ["random words", "generate random word", "random noun generator"], ["word ideas generator", "random vocabulary words", "pick a random word"], "transactional",
    "Words are drawn from the bundled dictionary or from curated noun, verb and adjective lists, filtered by your chosen length, and selected with cryptographically secure randomness so repeats are avoided.",
    "Writers, teachers, game masters and creative teams who need word prompts.",
    "Curated part-of-speech lists are small; the full dictionary option gives the widest variety."],
  "crossword-solver": ["crossword solver", ["crossword helper", "fill in crossword blanks", "crossword clue solver"], ["crossword pattern search", "words with known letters", "crossword answer finder"], "transactional",
    "Type the letters you know and use ? for blanks. The tool returns every dictionary word of that exact length matching the pattern, so you can check which fits the crossing letters.",
    "Crossword and word-puzzle solvers who want to narrow a clue quickly.",
    "It matches letters and length only — it does not understand clue meanings."],
  "scrabble-word-finder": ["scrabble word finder", ["scrabble helper", "scrabble word scores", "rack solver"], ["words from scrabble letters", "highest scoring scrabble words", "scrabble blank tiles"], "transactional",
    "Finds every dictionary word you can play from your rack (including blank tiles) and scores each one with standard English Scrabble letter values. Letters played from blanks score zero.",
    "Scrabble and word-tile players who want the highest-scoring legal plays.",
    "The word list is a general English dictionary, not the official tournament list — verify legality for competitive play."],
  // Age calculators
  "age-calculator": ["age calculator", ["calculate my age", "how old am i", "age in years months and days", "date of birth calculator"], ["exact age calculator", "age in days", "age calculator by birth date"], "transactional",
    "Your age is calculated with real calendar arithmetic: the tool borrows days from the previous month and months from the previous year, so leap years and different month lengths are handled exactly. It never divides days by 365.",
    "Anyone who needs their exact age for forms, applications, milestones or curiosity.",
    "The date of birth cannot be in the future, and the age-on date cannot be earlier than the date of birth; the age-on date may be in the past, today or in the future. Time zones are not considered — the calculation uses calendar dates."],
  "age-difference-calculator": ["age difference calculator", ["age gap calculator", "difference between two birthdates", "age gap in days"], ["how many years apart", "sibling age gap", "age difference in months"], "transactional",
    "Enter two dates of birth and the tool computes the exact calendar gap in years, months and days, plus the total number of days between them.",
    "Couples, siblings, parents and anyone comparing two birth dates.",
    "The earlier date is used as the start, so the order you enter them in does not matter."],
  "days-until-birthday": ["days until birthday", ["birthday countdown", "next birthday in days", "how many days until my birthday"], ["birthday countdown calculator", "days left until birthday", "birthday timer"], "transactional",
    "The tool finds your next birthday from today's date and counts the calendar days until it. If this year's birthday has already passed, it uses next year's date.",
    "Anyone planning a birthday, sending greetings or tracking a countdown.",
    "A date of birth in the future is rejected. 29 February birthdays are observed on 1 March in non-leap years (our stated policy)."],
  "next-birthday-calculator": ["next birthday calculator", ["when is my next birthday", "birthday weekday", "age turning"], ["next birthday date", "day of week of birthday", "how old will i be"], "transactional",
    "Shows the date and weekday of your next birthday, the number of days remaining and the age you will turn, using exact calendar arithmetic.",
    "Anyone who wants to know what day of the week their next birthday falls on.",
    "A date of birth in the future is rejected. 29 February birthdays are observed on 1 March in non-leap years (our stated policy)."],
  // Name generators
  "random-name-generator": ["random name generator", ["random person name", "fake name generator", "generate random names"], ["random full names", "name generator by gender", "random character names"], "transactional",
    "Names are combined from curated first-name and surname lists using cryptographically secure randomness. You can filter by gender and naming style, and include or exclude surnames.",
    "Writers, game masters, testers, teachers and anyone who needs plausible placeholder names.",
    "Name lists are curated and generic; they are not a census-accurate sample of any culture, and no origin claims are made."],
  "business-name-generator": ["business name generator", ["company name ideas", "startup name generator", "business name ideas"], ["brandable business names", "business names by industry", "company naming tool"], "transactional",
    "Rule-based combinations of your keyword with curated industry prefixes, suffixes and style patterns produce dozens of suggestions you can regenerate at will.",
    "Founders, freelancers and small businesses looking for name ideas.",
    "It does not check domain, trademark or company-register availability — always verify before adopting a name."],
  "baby-name-generator": ["baby name generator", ["boy names", "girl names", "unisex names", "baby name ideas"], ["baby names by letter", "short baby names", "baby name list"], "informational",
    "Browse curated boy, girl and unisex name lists, filter by first letter and length, and save favourites in your browser — nothing is uploaded.",
    "Expectant parents, family members and writers looking for character names.",
    "Lists are curated, not exhaustive or popularity-ranked. Favourites are stored only on your device."],
  "username-generator": ["username generator", ["unique username ideas", "handle generator", "gamertag ideas"], ["username from keyword", "short usernames", "username with numbers"], "transactional",
    "Your keyword is combined with style-specific prefixes, suffixes, numbers and symbols to produce a batch of candidate usernames in your chosen length.",
    "Anyone signing up for a new account who wants a consistent handle.",
    "It does not check availability on any platform — always verify on the service itself."],
  "fantasy-name-generator": ["fantasy name generator", ["fantasy character names", "kingdom name generator", "magical names"], ["elf names", "fantasy city names", "medieval names"], "transactional",
    "Names are assembled from syllable pools tuned to each type (character, kingdom, city, medieval, magical) using secure randomness, so every batch is different.",
    "Writers, game masters and world-builders.",
    "Names are generated, not drawn from any existing fictional universe."],
  "gaming-name-generator": ["gaming name generator", ["gamertag generator", "pro gamer name", "clan name ideas"], ["sweaty gamertags", "clean gaming names", "gamer username"], "transactional",
    "Your keyword is wrapped in style-specific tags and word lists (clean, clan, tagged or numbered) to produce gaming name ideas.",
    "Players on console, PC and mobile looking for a handle.",
    "It does not check availability on any platform."],
  "team-name-generator": ["team name generator", ["sports team names", "school team names", "fun team names"], ["team name ideas", "competition team names", "work team names"], "transactional",
    "Combines curated adjectives and nouns for sport, school, workplace and competition contexts, optionally prefixed with your own keyword.",
    "Coaches, teachers, event organisers and colleagues.",
    "Suggestions are generic and may coincide with existing team names — check before printing kit."],
  "brand-name-generator": ["brand name generator", ["brandable names", "product name ideas", "short brand names"], ["one word brand names", "brand naming tool", "company brand ideas"], "transactional",
    "Produces compact, one-word brand style combinations from your keyword and industry using curated word parts.",
    "Marketers, founders and product teams.",
    "No domain or trademark checks are performed."],
  // Wheels & pickers
  "wheel-of-names": ["wheel of names", ["random name picker", "spin the wheel", "random winner picker"], ["name wheel spinner", "random picker wheel", "wheel spinner for names"], "transactional",
    "Each entry gets an equal slice. When you spin, the winner is chosen first with cryptographically secure randomness, and the wheel is rotated so the pointer lands exactly on that slice — the result you see always matches the wheel.",
    "Teachers, event hosts, streamers, teams and anyone running a fair draw.",
    "Entries are stored only in your browser. The wheel is a fair randomiser, not a certified gambling device."],
  "yes-no-wheel": ["yes or no wheel", ["decision wheel", "yes no spinner", "coin flip alternative"], ["yes no decision maker", "spin yes or no", "random yes no"], "transactional",
    "The wheel spins between your choices (Yes and No by default) and lands on one using the same secure random selection as the Wheel of Names.",
    "Anyone who wants a quick, fair tie-breaker.",
    "It is random — it does not weigh the options."],
  "random-picker": ["random picker", ["pick a random name", "random chooser", "winner picker"], ["random selection from list", "pick one at random", "random list picker"], "transactional",
    "Paste a list and the tool selects one entry with cryptographically secure randomness. Optional elimination removes each winner until the pool resets.",
    "Teachers, organisers and teams picking a volunteer or winner.",
    "Duplicate entries are removed before picking."],
  "team-picker": ["team picker", ["random team generator", "split into teams", "group maker"], ["make random teams", "balanced team generator", "divide people into teams"], "transactional",
    "The list is shuffled with secure randomness and dealt round-robin into the number of teams you choose, so teams are as even as possible and nobody appears twice.",
    "Teachers, coaches, event organisers and workplaces.",
    "Team sizes differ by at most one person when the list does not divide evenly."],
  "giveaway-winner-picker": ["giveaway winner picker", ["raffle winner generator", "draw winners", "pick giveaway winners"], ["random giveaway winner", "multiple winners picker", "contest winner picker"], "transactional",
    "Selects the requested number of unique winners from your entrant list using secure randomness, so nobody can be drawn twice.",
    "Creators, brands and communities running giveaways.",
    "Duplicates in the entrant list are removed first; the winner count cannot exceed the number of entrants."],
  "random-number-generator": ["random number generator", ["random numbers", "random integer generator", "lottery number generator"], ["random number between", "unique random numbers", "dice roller alternative"], "transactional",
    "Numbers are drawn with cryptographically secure randomness. Without duplicates the tool uses a partial Fisher–Yates shuffle, so every number in the range is equally likely.",
    "Anyone needing fair random numbers for draws, games, sampling or testing.",
    "Ranges are limited to keep results fast; duplicates are only allowed when you enable them."],
  "decision-maker": ["decision maker", ["choose for me", "random decision", "decision picker"], ["can't decide tool", "pick one option", "random choice generator"], "transactional",
    "Enter your options and the tool picks one at random with secure randomness — no weighting, no history.",
    "Anyone stuck choosing between equally good options.",
    "It is intentionally random; it does not judge which option is better."],
  "classroom-name-picker": ["classroom name picker", ["student picker", "teacher name picker", "random student selector"], ["no repeat name picker", "pick a student", "class name wheel"], "transactional",
    "Students are shuffled into a pool and drawn without repeats until everyone has been picked; the pool then resets automatically. You can reset the history at any time.",
    "Teachers who want fair, no-repeat student selection.",
    "The roster stays in your browser and is never uploaded."],
  // Converters
  "length-converter": ["length converter", ["meters to feet", "kilometers to miles", "inches to centimeters"], ["cm to inches", "feet to meters", "distance converter"], "transactional",
    "Every unit is converted through metres using exact international definitions (for example 1 inch = 0.0254 m exactly), so results are precise rather than rounded approximations.",
    "Students, engineers, travellers, cooks and DIYers.",
    "Results are rounded for display only; the underlying factors are exact."],
  "weight-converter": ["weight converter", ["kg to lbs", "stones to kg", "grams to ounces"], ["pounds to kilograms", "ounces to grams", "mass converter"], "transactional",
    "Conversions run through kilograms using exact definitions (1 lb = 0.45359237 kg, 1 oz = 28.349523125 g).",
    "Cooks, travellers, athletes, students and shippers.",
    "Avoirdupois ounces and pounds are used; troy units are not included."],
  "temperature-converter": ["temperature converter", ["celsius to fahrenheit", "fahrenheit to celsius", "kelvin converter"], ["temperature conversion", "c to f", "f to c"], "transactional",
    "Uses the standard formulas: °F = °C × 9/5 + 32 and K = °C + 273.15, applied in both directions.",
    "Students, cooks, scientists and travellers.",
    "Values below absolute zero are calculated mathematically but are not physically meaningful."],
  "speed-converter": ["speed converter", ["mph to kmh", "kmh to mph", "knots to mph"], ["m/s to km/h", "speed conversion", "feet per second to mph"], "transactional",
    "Speeds are converted through metres per second using exact definitions (1 mph = 0.44704 m/s, 1 knot = 1852/3600 m/s).",
    "Drivers, pilots, sailors, runners and students.",
    "Wind speeds and vehicle speeds use the same units; no Beaufort scale is applied."],
  "area-converter": ["area converter", ["acres to hectares", "square feet to square meters", "hectares to acres"], ["area conversion", "sq ft to sq m", "square miles to square km"], "transactional",
    "Areas are converted through square metres using exact definitions (1 acre = 4046.8564224 m², 1 ft² = 0.09290304 m²).",
    "Farmers, estate agents, builders, students and gardeners.",
    "Land area units vary by country; US and imperial acres are treated as identical here."],
  "volume-converter": ["volume converter", ["liters to gallons", "ml to cups", "us gallon to liter"], ["volume conversion", "imperial gallon to liter", "tablespoons to ml"], "transactional",
    "Volumes are converted through litres. US customary units (US gallon, cup, tablespoon, teaspoon) and Imperial gallons are kept distinct and clearly labelled.",
    "Cooks, bakers, bartenders, students and scientists.",
    "Cups and spoons are US customary measures; Imperial cups are not included."],
  "time-converter": ["time converter", ["hours to minutes", "days to seconds", "weeks to days"], ["time unit converter", "ms to seconds", "years to days"], "transactional",
    "Durations are converted through seconds using exact factors for milliseconds to weeks. Months and years use stated Gregorian averages (30.436875 and 365.2425 days).",
    "Developers, students, project planners and anyone comparing durations.",
    "Month and year conversions are averages — real calendar months and years vary in length."],
  "data-storage-converter": ["data storage converter", ["mb to gb", "kibibytes", "bytes to bits"], ["gb to mb", "gib to mib", "storage size converter"], "transactional",
    "Values are converted through bytes. Decimal SI units (KB, MB, GB) use powers of 1000 and binary IEC units (KiB, MiB, GiB) use powers of 1024 — both are shown and never mixed.",
    "Developers, IT admins, students and anyone comparing storage sizes.",
    "Manufacturer capacities use decimal units, so a 1 TB disk shows less in binary units."],
  "pressure-converter": ["pressure converter", ["psi to bar", "atm to pa", "mmhg to kpa"], ["pressure conversion", "bar to psi", "atmosphere converter"], "transactional",
    "Pressures are converted through pascals using exact definitions (1 atm = 101325 Pa exactly, 1 mmHg = 101325/760 Pa).",
    "Engineers, technicians, meteorologists, divers and students.",
    "Gauge and absolute pressure are not distinguished — convert the value you have."],
};

export function seoFor(slug: string, name: string, shortDescription: string, keywords: string[]): ToolSeo {
  const raw = S[slug];
  if (!raw) {
    return {
      primaryKeyword: name.toLowerCase(),
      secondaryKeywords: keywords.slice(0, 4),
      relatedPhrases: keywords.slice(4, 8),
      searchIntent: "transactional",
      how: `${name} processes your input entirely in your browser and returns results immediately. ${shortDescription}`,
      who: "Anyone who needs a fast, free tool without creating an account.",
      limits: "Inputs are processed locally and are not stored on our servers.",
    };
  }
  const [primaryKeyword, secondaryKeywords, relatedPhrases, searchIntent, how, who, limits] = raw;
  return { primaryKeyword, secondaryKeywords, relatedPhrases, searchIntent, how, who, limits };
}
