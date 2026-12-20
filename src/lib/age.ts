/** Parse YYYY-MM-DD as a local calendar date (no timezone drift). */
export function parseDateInput(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s?.trim() ?? "");
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(y, mo - 1, d);
  if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return null;
  return dt;
}
export function toInputValue(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function isLeapYear(y: number): boolean { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
function daysInMonth(y: number, m0: number): number { return new Date(y, m0 + 1, 0).getDate(); }

/** Exact calendar age: borrowing days from the previous month, months from years. */
export interface AgeBreakdown { years: number; months: number; days: number; totalMonths: number; totalWeeks: number; totalDays: number; totalHours: number; }
export function ageBetween(dob: Date, target: Date): AgeBreakdown {
  if (target.getTime() < dob.getTime()) throw new Error("Target date must not be before date of birth.");
  let years = target.getFullYear() - dob.getFullYear();
  let months = target.getMonth() - dob.getMonth();
  let days = target.getDate() - dob.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = target.getMonth() === 0 ? 11 : target.getMonth() - 1;
    const prevYear = target.getMonth() === 0 ? target.getFullYear() - 1 : target.getFullYear();
    days += daysInMonth(prevYear, prevMonth);
  }
  if (months < 0) { years -= 1; months += 12; }
  const totalDays = Math.floor((Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) - Date.UTC(dob.getFullYear(), dob.getMonth(), dob.getDate())) / 86400000);
  return { years, months, days, totalMonths: years * 12 + months, totalWeeks: Math.floor(totalDays / 7), totalDays, totalHours: totalDays * 24 };
}

/**
 * Birthday in a given year. Policy: Feb 29 birthdays are observed on Mar 1 in non-leap years.
 */
export function birthdayInYear(dob: Date, year: number): Date {
  const m = dob.getMonth(), d = dob.getDate();
  if (m === 1 && d === 29 && !isLeapYear(year)) return new Date(year, 2, 1);
  return new Date(year, m, d);
}
export interface NextBirthday { date: Date; daysRemaining: number; turningAge: number; weekday: string; isToday: boolean; }
export function nextBirthday(dob: Date, from: Date = new Date()): NextBirthday {
  const today = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  let cand = birthdayInYear(dob, today.getFullYear());
  if (cand.getTime() < today.getTime()) cand = birthdayInYear(dob, today.getFullYear() + 1);
  const days = Math.floor((Date.UTC(cand.getFullYear(), cand.getMonth(), cand.getDate()) - Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  return { date: cand, daysRemaining: days, turningAge: cand.getFullYear() - dob.getFullYear(), weekday: cand.toLocaleDateString("en-US", { weekday: "long" }), isToday: days === 0 };
}
export function validateBirthDate(dob: Date, target: Date): string | null {
  if (target.getTime() < dob.getTime()) return "Target date cannot be before the date of birth.";
  const now = new Date(); now.setHours(23, 59, 59, 999);
  // Age calculator forbids future DOB relative to today even if target is future? Spec: prevent future birth dates.
  if (dob.getTime() > now.getTime()) return "Date of birth cannot be in the future.";
  return null;
}
export function formatLongDate(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}
