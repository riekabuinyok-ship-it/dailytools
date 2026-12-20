import type { ToolContent } from "../tool-content";

/** Unique content for the four Age Calculator pages. */
export const AGE_TOOLS_CONTENT: Record<string, ToolContent> = {
  "age-calculator": {
    intro:
      "This age calculator gives your exact age on a date you choose, counted in whole years, months and days rather than approximated with a decimal. It also reports the totals since birth (months, weeks, days and hours), the weekday you were born on and how far away your next birthday is. Leave the age-on-date box as it is to see your age today, or set any other date to check how old you were, or will be, on that day.",
    instructions: [
      "Enter your date of birth in the Date of birth field, which is marked as required. A date of birth in the future is rejected.",
      "Leave Age on date on today's date, or change it to any date you want to measure against. It may be in the past, today or in the future, but never earlier than your date of birth.",
      "Press Calculate age.",
      "Read the banner for the years, months and days, then the tiles for total months, total weeks, total days, total hours, the weekday you were born on, your next birthday and the days remaining until it.",
      "Press Copy summary to put a one-line result on your clipboard, for example Age: 36y 6m 5d (13,337 days lived).",
    ],
    example: {
      input: "Date of birth: 15 June 1990. Age on date: 20 December 2026.",
      result:
        "36 yrs 6 mo 5 days. Total months 438, total weeks 1,905, total days 13,337, total hours 320,088. Born on Friday. Next birthday Tuesday, June 15, 2027, with 177 days to go.",
    },
    faqs: [
      {
        q: "Why doesn't the calculator just divide the number of days by 365?",
        a: "Because calendar years are 365 or 366 days long and months vary from 28 to 31 days, so dividing by 365 gives a decimal that does not line up with real birthdays. The calculator counts whole years first, then whole months, then the days left over, which is how ages are normally stated. The total days figure is worked out separately and is exact: 15 June 1990 to 20 December 2026 is 13,337 days.",
      },
      {
        q: "How is a 29 February birthday handled?",
        a: "The age breakdown counts straight from the date you were born, so someone born on 29 February 2000 is exactly 26 years old on 1 March 2026 and 25 years, 11 months and 30 days old on 28 February 2026. The next-birthday figures follow the policy stated on this site: a 29 February birthday is observed on 1 March in years that are not leap years.",
      },
      {
        q: "Does my time zone or daylight saving change the result?",
        a: "No. Both dates are read as calendar dates and the counts are worked out from those dates, so the same pair of dates gives the same answer wherever you are. Only the default Age on date follows the current date on your own device. Total hours is total days multiplied by 24, so it does not include the extra or missing hour from a daylight saving change.",
      },
      {
        q: "Can I work out my age on a future date?",
        a: "Yes. Age on date can be any date that is not earlier than your date of birth, including a date that has not happened yet. The date of birth itself must not be in the future, and dates that do not exist, such as 29 February 2023, are rejected; in either case the calculator shows an error instead of a result.",
      },
      {
        q: "What is the difference between the banner and the total figures?",
        a: "The banner is the calendar breakdown: the years, months and days you would say out loud. The tiles are running totals since birth, where total months adds up the whole months, total weeks is the total days divided by seven and rounded down, and total hours is the total days multiplied by 24. The next birthday and days-to-next-birthday tiles are counted from the Age on date you entered, not from today.",
      },
      {
        q: "What is an exact age useful for?",
        a: "School and nursery cut-off dates, pension and benefit questions, age bands in sport or medicine, and any form that asks for your age on a particular date. Because Age on date accepts a date in the past, you can also check how old someone was on a given day.",
      },
      {
        q: "Is my date of birth sent to your servers?",
        a: "No. The date is processed in your browser and is never sent to or stored on our servers. The page does record anonymous aggregate usage counts, such as which tool was used and how often, and optional analytics or advertising cookies may be loaded after you consent in the cookie banner.",
      },
    ],
    accuracy:
      "Dates are treated as calendar dates only: there is no time of day, no time zone and no daylight saving adjustment, and total hours is simply total days multiplied by 24. The date of birth must be a real date that is not in the future; the age-on date may be in the past, today or in the future, but never earlier than the date of birth. Anything else is rejected with an error message. The breakdown counts whole months first, and a month that would land on a day that does not exist — 31 February, for example — is taken as the first day of the following month, so years, months and days are never negative and the total day count stays exact.",
  },

  "age-difference-calculator": {
    intro:
      "Two dates of birth, one exact gap. This tool compares any two birthdays and reports the difference in years, months and days, together with the total number of days between them, so you can see the gap precisely instead of rounding to whole years. It suits siblings, classmates, colleagues or anyone else whose ages you want to compare.",
    instructions: [
      "Enter the first date of birth in the First date of birth field.",
      "Enter the second date of birth in the Second date of birth field.",
      "Press Calculate difference.",
      "Read the age gap banner for the years, months and days, then the tiles for years apart, months, days and total days apart.",
    ],
    example: {
      input: "First date of birth: 12 March 1988. Second date of birth: 25 November 1991.",
      result: "Age gap 3 yrs 8 mo 13 days. Years apart 3, months 8, days 13, total days apart 1,353.",
    },
    faqs: [
      {
        q: "Does it matter which date I enter first?",
        a: "No. The calculator puts the two dates in order and measures from the earlier one, so swapping the fields gives the same answer. 12 March 1988 and 25 November 1991 are 3 years, 8 months and 13 days apart either way round.",
      },
      {
        q: "Is the gap worked out by multiplying the years by 365?",
        a: "No. The years, months and days come from calendar arithmetic: whole years, then whole months, then the remaining days. Total days apart is counted day by day, so leap days inside the span are included. 1 January 2000 to 1 January 2010 is 3,653 days rather than 3,650.",
      },
      {
        q: "How do leap years affect the gap?",
        a: "Every leap day between the two dates adds one day to the total days apart. The breakdown uses the real length of each month, including a 29-day February in leap years, so a pair of dates that straddles a leap day is measured with the true month lengths rather than an average, and there is nothing to adjust by hand.",
      },
      {
        q: "What happens with dates of birth on 29 February?",
        a: "Here a 29 February date is treated as an ordinary calendar date and the two dates are simply compared. The policy of observing 29 February birthdays on 1 March in non-leap years applies to the birthday tools on this site, not to this comparison. For example, 29 February 2000 and 1 March 2026 are 26 years and 9,497 days apart.",
      },
      {
        q: "Do time zones matter?",
        a: "No. Both entries are plain calendar dates and the difference is worked out from those dates, so the answer is the same wherever you are. There is no time-of-day input, and a daylight saving change does not add or remove a day from the count.",
      },
      {
        q: "Does the tool check the dates I enter?",
        a: "It checks that both fields contain real calendar dates and asks you to fill them in if one is missing or invalid. It does not reject dates in the future, so you can compare a birth date with a date that has not happened yet: 1 January 2020 and 1 January 2030 are 10 years and 3,653 days apart.",
      },
      {
        q: "What is an age gap useful for?",
        a: "Checking sibling spacing, comparing school year groups, confirming an age gap for a competition or sports rule, or settling the question of how far apart two people really are.",
      },
      {
        q: "Why can the days figure look odd for dates at the end of a month?",
        a: "The breakdown counts whole months first, and a month that would land on a day that does not exist — 31 February, for example — is taken as the first day of the following month. That is why 31 January 1990 against 1 March 2026 reports 36 years, 1 month and 0 days rather than a negative remainder. The total days apart, 13,178, is the exact count either way.",
      },
    ],
    accuracy:
      "This tool compares calendar dates only: there is no time of day, no time zone and no daylight saving adjustment, and both fields must contain real dates. It does not check whether the dates are in the past, so future dates are accepted and measured like any other pair. Total days apart is an exact day count, and the years, months and days breakdown never shows a negative component: a month that would fall on a non-existent day is taken as the first day of the next month.",
  },

  "days-until-birthday": {
    intro:
      "Find out how many days are left until your next birthday, counted from today. Enter a date of birth and the tool works out the date of the next birthday, the weekday it falls on, the days remaining and the age you will turn. When the birthday is today, the banner says so instead of showing a number.",
    instructions: [
      "Enter your date of birth in the Your birthday (date of birth) field.",
      "The countdown appears as soon as the date is valid and counts whole days from today's date on your device.",
      "Check the four tiles: the date of your next birthday, the weekday, the days remaining and the age you will turn.",
      "Press Calculate to confirm the entry. A date of birth after today is rejected, and confirming records an anonymous usage count for the page.",
    ],
    example: {
      input: "Your birthday (date of birth): 15 June 1990, calculated on 20 December 2026.",
      result:
        "177 days. Next birthday Tuesday, June 15, 2027, weekday Tuesday, days remaining 177, turning age 37. This assumes the calculation is run on 20 December 2026.",
    },
    faqs: [
      {
        q: "Which date does the countdown start from?",
        a: "From today, using the current date on your own device. It counts whole calendar days, so the number drops by one at midnight where you are. That is why the example is quoted for a specific date: run it on another day and the figure will be different.",
      },
      {
        q: "What if my birthday has already passed this year?",
        a: "The countdown moves on to next year's birthday. Someone born on 19 December 1990 who checks on 20 December 2026 is told there are 364 days to go, with the next birthday on Sunday, December 19, 2027 and a turning age of 37.",
      },
      {
        q: "What does it show on the birthday itself?",
        a: "The banner reads Happy birthday — today!, the days remaining tile shows Today and the turning age is the age you reach that day. A 15 June birthday checked on 15 June 2027 shows that same day as the next birthday, with a turning age of 37.",
      },
      {
        q: "How is a 29 February birthday counted?",
        a: "Under the policy shown on the page, a 29 February birthday is observed on 1 March in years that are not leap years and falls on 29 February in leap years. Someone born on 29 February 2000 who checks on 20 December 2026 gets 71 days to Monday, March 1, 2027, turning 27; in 2028 the same birthday falls on Tuesday, February 29, 2028.",
      },
      {
        q: "Does the countdown allow for leap years and different month lengths?",
        a: "Yes. It counts the actual calendar days between today and the next birthday, so a leap day inside the span adds one day: 1 June 2027 to 28 February 2028 is 272 days, and to 29 February 2028 it is 273. Nothing is approximated with 52 weeks or 365 days.",
      },
      {
        q: "Does my time zone matter?",
        a: "Only in one way: today is the date your device reports, so two people checking at the same moment on opposite sides of the date line can see different counts. The birthday itself is a plain calendar date and is never shifted by a time zone, and no time of day is used.",
      },
      {
        q: "What is the countdown useful for?",
        a: "Planning a party or a card, setting a reminder, or counting down to a milestone birthday. The turning age tile shows which birthday the countdown refers to.",
      },
      {
        q: "Does the page store my birthday?",
        a: "No. Your date of birth is processed in your browser and is never sent to or stored on our servers. The site does record anonymous aggregate usage counts for the page, and optional analytics or advertising cookies may be loaded after you consent in the cookie banner.",
      },
    ],
    accuracy:
      "The countdown is measured in whole calendar days from the current date on your device; it has no time-of-day, time zone or daylight saving adjustment and it changes at local midnight. Only real calendar dates are accepted, and a date of birth after today is rejected. A 29 February birthday follows the stated policy of being observed on 1 March in non-leap years, so the figure can differ from a count that uses 28 February.",
  },

  "next-birthday-calculator": {
    intro:
      "This tool answers a small question precisely: when is your next birthday, which day of the week does it fall on, and how old will you be? It looks at today's date, finds the next occurrence of your birthday (including the 1 March rule for 29 February) and reports the date, the weekday, the days remaining and the age you will turn. Use it to see whether a birthday lands on a weekend or to plan ahead for a milestone.",
    instructions: [
      "Enter your date of birth in the Your birthday (date of birth) field.",
      "The next birthday appears as soon as the date is valid and is measured from today's date on your device.",
      "Read the banner for the full date of your next birthday, then the tiles for the weekday, the days remaining and the age you will turn.",
      "Press Calculate to confirm the entry; a date of birth after today is rejected.",
    ],
    example: {
      input: "Your birthday (date of birth): 29 February 2000, calculated on 20 December 2026.",
      result:
        "Monday, March 1, 2027. Weekday Monday, days remaining 71, turning age 27. This assumes the calculation is run on 20 December 2026; 2027 is not a leap year, so the birthday is observed on 1 March.",
    },
    faqs: [
      {
        q: "What does this calculator show?",
        a: "Four things: the full date of your next birthday, the weekday it falls on, the number of days until it and the age you will turn on that day. Everything is measured from today's date on your device.",
      },
      {
        q: "How is the age I will turn worked out?",
        a: "It is the year of the next birthday minus the year you were born. Someone born in 2000 whose next birthday falls in 2027 is turning 27, and the same person is turning 28 when the next birthday falls in 2028.",
      },
      {
        q: "How does it treat a 29 February birthday?",
        a: "The stated policy is that 29 February birthdays are observed on 1 March in years that are not leap years, and fall on 29 February in leap years. A 29 February 2000 birthday checked on 20 December 2026 is shown as Monday, March 1, 2027, and in a leap year it is shown as Tuesday, February 29, 2028.",
      },
      {
        q: "Why does my birthday fall on a different weekday each year?",
        a: "A calendar year is 52 weeks plus one day, or plus two days in a leap year, so the same date moves forward one weekday each year and two weekdays when a leap day falls in between. 1 March 2027 is a Monday and 1 March 2028 is a Wednesday.",
      },
      {
        q: "Does the calculator use my time zone?",
        a: "It uses today's date as your device reports it, so the answer can differ for someone who has already moved on to the next calendar day. The birthday itself is a plain calendar date and is never shifted by a time zone, and no time of day is involved.",
      },
      {
        q: "Does it handle leap years and month lengths properly?",
        a: "Yes. It takes your day and month in the current year, or in the following year if this year's birthday has already passed, and the days remaining are a real calendar count rather than an estimate based on 365 days.",
      },
      {
        q: "What can I use it for?",
        a: "Checking whether a birthday lands on a weekend, planning a celebration, working out the date of a milestone birthday, or confirming which birthday comes next.",
      },
      {
        q: "What happens to the date I type in?",
        a: "It stays in your browser. Your date of birth is processed locally and is never sent to or stored on our servers, although the site does record anonymous aggregate usage counts and may load optional analytics or advertising cookies after you consent.",
      },
    ],
    accuracy:
      "Results are calendar dates only: there is no time of day, time zone or daylight saving adjustment, and today is taken from your own device, so the answer can change at local midnight. The field accepts real calendar dates only and rejects a date of birth after today. A 29 February birthday is shown on 1 March in non-leap years under the stated policy, which may not be the date you celebrate.",
  },
};
