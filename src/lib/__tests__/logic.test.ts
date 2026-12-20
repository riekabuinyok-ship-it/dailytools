import { describe, expect, it } from "vitest";
import { convert } from "../converters";
import { ageBetween, nextBirthday, parseDateInput } from "../age";
import { anagramWords, findPatternWords, scrabbleScore, unscrambleWords, wordCount } from "../words";
import { randomNumbers, makeTeams, pickWinners, ClassroomPicker, spinRotation, wheelPointerIndex } from "../random";

const near = (a: number, b: number, eps = 1e-6) => expect(Math.abs(a - b)).toBeLessThan(eps);

describe("converters", () => {
  it("length: 1 mi = 1609.344 m, 12 in = 1 ft", () => { near(convert("length", 1, "mi", "m"), 1609.344); near(convert("length", 12, "in", "ft"), 1); });
  it("weight: 1 kg in lb, 16 oz = 1 lb", () => { near(convert("weight", 1, "kg", "lb"), 2.2046226218, 1e-9); near(convert("weight", 16, "oz", "lb"), 1); });
  it("temperature formulas", () => { near(convert("temperature", 100, "c", "f"), 212); near(convert("temperature", 32, "f", "c"), 0); near(convert("temperature", 0, "c", "k"), 273.15); near(convert("temperature", -40, "c", "f"), -40); });
  it("speed/area/volume/pressure/data/time", () => {
    near(convert("speed", 100, "kmh", "mph"), 62.13711922, 1e-8);
    near(convert("area", 1, "ha", "acre"), 2.47105381, 1e-8);
    near(convert("volume", 1, "usgal", "l"), 3.785411784); near(convert("volume", 1, "impgal", "l"), 4.54609);
    near(convert("pressure", 1, "atm", "Pa"), 101325); near(convert("pressure", 760, "mmhg", "atm"), 1);
    near(convert("data", 1, "GiB", "MiB"), 1024); near(convert("data", 1, "GB", "MB"), 1000);
    near(convert("time", 1, "wk", "d"), 7); near(convert("time", 24, "h", "s"), 86400);
  });
});
describe("age (exact calendar arithmetic)", () => {
  it("leap years & month lengths", () => {
    const dob = parseDateInput("2000-02-29")!, t = parseDateInput("2024-02-29")!;
    const a = ageBetween(dob, t); expect(a.years).toBe(24); expect(a.totalDays).toBeGreaterThan(0);
    const b = ageBetween(parseDateInput("1990-06-15")!, parseDateInput("2026-06-15")!);
    expect(b).toMatchObject({ years: 36, months: 0, days: 0 });
    const c = ageBetween(parseDateInput("2020-01-31")!, parseDateInput("2020-03-01")!);
    expect(c.totalDays).toBe(30); // Jan31 -> Mar1 in leap Feb = 30 days
  });
  it("rejects invalid dates & Feb29 policy = Mar 1 in non-leap years", () => {
    expect(parseDateInput("2023-02-29")).toBeNull();
    const nb = nextBirthday(parseDateInput("2000-02-29")!, parseDateInput("2025-01-01")!);
    expect(nb.date.getMonth()).toBe(2); expect(nb.date.getDate()).toBe(1); expect(nb.turningAge).toBe(25);
  });
});
describe("words", () => {
  const dict = ["listen", "enlist", "silent", "apple", "appeal", "plea", "cat", "cot", "cut", "able", "axle"];
  it("unscramble, anagram, pattern, scrabble, counter", () => {
    expect(unscrambleWords(dict, "aeplp")).toContain("apple");
    expect(anagramWords(dict, "listen")).toEqual(expect.arrayContaining(["enlist", "silent"]));
    expect(findPatternWords(dict, { pattern: "c?t" })).toEqual(["cat", "cot", "cut"]);
    expect(scrabbleScore("quiz")).toBe(22);
    expect(wordCount("Hello world. Second sentence!\n\nNew para.")).toMatchObject({ words: 6, sentences: 3, paragraphs: 2 });
  });
});
describe("random tools", () => {
  it("numbers unique/within range, teams cover everyone once, classroom no-repeat cycle", () => {
    const nums = randomNumbers(1, 49, 6, false); expect(new Set(nums).size).toBe(6); nums.forEach(n => expect(n).toBeGreaterThanOrEqual(1));
    expect(() => randomNumbers(1, 5, 9, false)).toThrow();
    const teams = makeTeams(["a", "b", "c", "d", "e", "f"], 3); expect(teams.flat().sort()).toEqual(["a", "b", "c", "d", "e", "f"]);
    expect(pickWinners(["a", "b", "c"], 2)).toHaveLength(2);
    const cp = new ClassroomPicker(["x", "y", "z"]); const seen = new Set([cp.pick(), cp.pick(), cp.pick()]); expect(seen.size).toBe(3);
  });
  it("wheel: pointer always lands on the pre-selected winner segment", () => {
    for (const count of [2, 3, 6, 12]) {
      for (const winIdx of Array.from({ length: count }, (_, i) => i)) {
        for (const startDeg of [0, 37, 180, 359.5, 1234]) {
          const startRad = (startDeg * Math.PI) / 180;
          const finalRad = ((startDeg + spinRotation(startRad, winIdx, count)) * Math.PI) / 180;
          expect(wheelPointerIndex(finalRad, count)).toBe(winIdx);
        }
      }
    }
    // mid-spin values always map to a valid segment
    for (let d = 0; d < 720; d += 3.7) { const i = wheelPointerIndex((d * Math.PI) / 180, 8); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(8); }
  });
});
