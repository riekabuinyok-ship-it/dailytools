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

/**
 * Adds whole months to a date. When the day does not exist in the resulting month
 * (for example 31 February), the result is the first day of the following month — the same
 * policy this site uses for 29 February birthdays. This keeps every component positive.
 */
export function addMonths(dob: Date, n: number): Date {
  const total = dob.getFullYear() * 12 + dob.getMonth() + n;
  const y = Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  if (dob.getDate() > daysInMonth(y, m)) return new Date(y, m + 1, 1);
  return new Date(y, m, dob.getDate());
}

/** Exact calendar age: whole years, then whole months, then the days left over. */
export interface AgeBreakdown { years: number; months: number; days: number; totalMonths: number; totalWeeks: number; totalDays: number; totalHours: number; }
export function ageBetween(dob: Date, target: Date): AgeBreakdown {
  if (target.getTime() < dob.getTime()) throw new Error("Target date must not be before date of birth.");
  // The largest whole number of months that still fits on or before the target date.
  let totalMonths = (target.getFullYear() - dob.getFullYear()) * 12 + (target.getMonth() - dob.getMonth());
  if (addMonths(dob, totalMonths).getTime() > target.getTime()) totalMonths -= 1;
  const anchor = addMonths(dob, totalMonths);
  const days = Math.floor((Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) - Date.UTC(anchor.getFullYear(), anchor.getMonth(), anchor.getDate())) / 86400000);
  const totalDays = Math.floor((Date.UTC(target.getFullYear(), target.getMonth(), target.getDate()) - Date.UTC(dob.getFullYear(), dob.getMonth(), dob.getDate())) / 86400000);
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12, days, totalMonths, totalWeeks: Math.floor(totalDays / 7), totalDays, totalHours: totalDays * 24 };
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
/**
 * Date policy, applied consistently by every age tool:
 *  1. The date of birth cannot be in the future.
 *  2. The age-on date may be in the past, today or in the future.
 *  3. The age-on date cannot be earlier than the date of birth.
 */
export function validateBirthDate(dob: Date, target: Date): string | null {
  const now = new Date(); now.setHours(23, 59, 59, 999);
  if (dob.getTime() > now.getTime()) return "Date of birth cannot be in the future.";
  if (target.getTime() < dob.getTime()) return "Age on date cannot be earlier than the date of birth.";
  return null;
}
export function formatLongDate(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}
