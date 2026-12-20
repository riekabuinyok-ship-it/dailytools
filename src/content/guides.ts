/**
 * Educational guides — the scalable content architecture for long-form articles.
 * Add a guide here and it is automatically listed, rendered, added to the sitemap and linked from tools.
 */
export interface Guide {
  slug: string;
  title: string;
  /** Optional shorter title for the <title> tag when the headline is too long for search results. */
  seoTitle?: string;
  description: string;
  category: string;
  readingMinutes: number;
  updated: string; // ISO date
  relatedTools: { category: string; slug: string }[];
  sections: { heading: string; body: string[] }[];
}

export const GUIDES: Guide[] = [
  {
    slug: "how-exact-age-is-calculated",
    title: "How exact age is calculated (and why dividing by 365 is wrong)",
    seoTitle: "How exact age is calculated",
    description: "A plain-English explanation of calendar age arithmetic, leap years and month lengths — and how to calculate an exact age in years, months and days.",
    category: "age-calculators",
    readingMinutes: 4,
    updated: "2026-01-15",
    relatedTools: [{ category: "age-calculators", slug: "age-calculator" }, { category: "age-calculators", slug: "age-difference-calculator" }],
    sections: [
      { heading: "The shortcut that fails", body: [
        "Many quick calculators divide the number of days between two dates by 365. That is wrong twice over: it ignores leap days, and it cannot tell you how many whole months have passed.",
        "An exact age needs calendar arithmetic: count whole years first, then whole months, then the remaining days.",
      ]},
      { heading: "How the borrowing works", body: [
        "Start with years = end year − birth year, months = end month − birth month, days = end day − birth day.",
        "If days is negative, borrow the number of days in the month that came before the end date and subtract one month. If months is then negative, borrow 12 months and subtract one year.",
        "This handles February correctly, including 29 February in leap years, and months of 28, 30 or 31 days.",
      ]},
      { heading: "Leap years in one line", body: [
        "A year is a leap year if it is divisible by 4, except centuries, which must be divisible by 400. So 2000 was a leap year and 1900 was not.",
      ]},
      { heading: "Try it yourself", body: [
        "Enter your date of birth in the Age Calculator and you will see the exact breakdown plus total days, weeks and hours lived — all computed in your browser.",
      ]},
    ],
  },
  {
    slug: "how-word-unscramblers-work",
    title: "How word unscramblers work",
    description: "What happens behind the scenes when you type scrambled letters, why real dictionaries matter, and how blank tiles are handled.",
    category: "word-tools",
    readingMinutes: 3,
    updated: "2026-01-15",
    relatedTools: [{ category: "word-tools", slug: "word-unscrambler" }, { category: "word-tools", slug: "anagram-solver" }, { category: "word-tools", slug: "scrabble-word-finder" }],
    sections: [
      { heading: "Letter counting, not guessing", body: [
        "An unscrambler counts how many of each letter you have, then checks every word in a dictionary to see whether it can be built from exactly those letters. Nothing is invented.",
      ]},
      { heading: "Why the dictionary matters", body: [
        "The quality of the results depends entirely on the word list. DailyTools bundles about 275,000 English words, which covers everyday vocabulary and most puzzle answers.",
        "It is a general dictionary, not an official tournament word list — check legality for competitive play.",
      ]},
      { heading: "Blank tiles", body: [
        "When you add blank tiles, any letter can stand in for them. The tool allows up to three blanks and still requires every other letter to come from your rack.",
      ]},
    ],
  },
  {
    slug: "running-a-fair-random-draw",
    title: "How to run a fair random draw",
    description: "What makes a random pick fair, why browser randomness is trustworthy, and how to avoid common mistakes when picking winners.",
    category: "random-wheels",
    readingMinutes: 3,
    updated: "2026-01-15",
    relatedTools: [{ category: "random-wheels", slug: "wheel-of-names" }, { category: "random-wheels", slug: "giveaway-winner-picker" }, { category: "random-wheels", slug: "team-picker" }],
    sections: [
      { heading: "Fair means equal chances", body: [
        "A fair draw gives every entry the same probability of being chosen, and prevents the same person being picked twice in one draw.",
      ]},
      { heading: "Why browser randomness is fine", body: [
        "DailyTools uses the Web Crypto API (crypto.getRandomValues), the same source browsers use for security-sensitive randomness. It is not predictable from earlier results.",
      ]},
      { heading: "Common mistakes", body: [
        "Duplicated names skew the odds — remove duplicates first. Picking winners one at a time without removing them can produce repeats; use the elimination option or the multi-winner picker instead.",
      ]},
      { heading: "Keep it honest", body: [
        "Announce the rules before the draw, keep the entrant list visible, and record the result. A random tool cannot fix an unfair process.",
      ]},
    ],
  },
];

export const guideBySlug = (slug: string) => GUIDES.find(g => g.slug === slug);
