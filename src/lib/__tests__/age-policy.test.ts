import { describe, expect, it } from "vitest";
import { addMonths, ageBetween, nextBirthday, parseDateInput, validateBirthDate } from "../age";

const d = (s: string) => parseDateInput(s)!;

describe("age date policy", () => {
  it("rejects a date of birth in the future", () => {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const today = new Date();
    expect(validateBirthDate(tomorrow, today)).toBe("Date of birth cannot be in the future.");
  });

  it("accepts an age-on date in the past, today or the future", () => {
    const dob = d("1990-01-01");
    expect(validateBirthDate(dob, d("2000-01-01"))).toBeNull(); // past
    expect(validateBirthDate(dob, new Date())).toBeNull();       // today
    expect(validateBirthDate(dob, d("2099-01-01"))).toBeNull(); // future
  });

  it("rejects an age-on date earlier than the date of birth", () => {
    expect(validateBirthDate(d("2000-01-01"), d("1999-12-31"))).toBe("Age on date cannot be earlier than the date of birth.");
  });
});

describe("age arithmetic never produces negative components", () => {
  const cases: [string, string][] = [
    ["1990-01-31", "1990-03-01"],
    ["1990-01-30", "1990-03-01"],
    ["1990-01-31", "1990-02-28"],
    ["2020-01-31", "2020-02-29"],
    ["1990-03-31", "1990-04-30"],
    ["1990-08-31", "1990-09-30"],
    ["1990-12-31", "1991-01-01"],
    ["2000-02-29", "2026-02-28"],
    ["2000-02-29", "2026-03-01"],
    ["1990-06-15", "2026-12-20"],
  ];

  it("years, months and days are always zero or positive", () => {
    for (const [dob, target] of cases) {
      const a = ageBetween(d(dob), d(target));
      expect(a.years, `${dob} -> ${target}`).toBeGreaterThanOrEqual(0);
      expect(a.months, `${dob} -> ${target}`).toBeGreaterThanOrEqual(0);
      expect(a.days, `${dob} -> ${target}`).toBeGreaterThanOrEqual(0);
      expect(a.months).toBeLessThan(12);
      expect(a.days).toBeLessThan(31);
    }
  });

  it("matches the documented worked example", () => {
    const a = ageBetween(d("1990-06-15"), d("2026-12-20"));
    expect(a).toMatchObject({ years: 36, months: 6, days: 5, totalMonths: 438, totalWeeks: 1905, totalDays: 13337, totalHours: 320088 });
  });

  it("keeps total days exact for month-end spans", () => {
    expect(ageBetween(d("1990-01-31"), d("1990-03-01")).totalDays).toBe(29);
    expect(ageBetween(d("2020-01-31"), d("2020-03-01")).totalDays).toBe(30); // leap February
    expect(ageBetween(d("1990-12-31"), d("1991-01-01")).totalDays).toBe(1);
  });

  it("handles 29 February birthdays with the stated 1 March policy", () => {
    expect(ageBetween(d("2000-02-29"), d("2026-02-28"))).toMatchObject({ years: 25, months: 11, days: 30 });
    expect(ageBetween(d("2000-02-29"), d("2026-03-01"))).toMatchObject({ years: 26, months: 0, days: 0 });
    const nb = nextBirthday(d("2000-02-29"), d("2026-01-01"));
    expect(nb.date.getMonth()).toBe(2);
    expect(nb.date.getDate()).toBe(1);
  });

  it("addMonths overflows to the first of the next month", () => {
    expect(addMonths(d("1990-01-31"), 1).toDateString()).toBe(new Date(1990, 2, 1).toDateString());
    expect(addMonths(d("2000-02-29"), 12).toDateString()).toBe(new Date(2001, 2, 1).toDateString());
    expect(addMonths(d("1990-06-15"), 438).toDateString()).toBe(new Date(2026, 11, 15).toDateString());
  });

  it("still refuses a target before the date of birth", () => {
    expect(() => ageBetween(d("2000-01-01"), d("1990-01-01"))).toThrow();
  });
});
