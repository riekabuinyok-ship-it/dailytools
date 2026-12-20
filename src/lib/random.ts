import { sampleSecure, shuffleSecure, secureRandomInt } from "./utils";
export function parseList(text: string): string[] {
  return text.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
}
export function dedupeKeepOrder(list: string[]): string[] { return [...new Set(list)]; }
export function randomNumbers(min: number, max: number, count: number, allowDuplicates: boolean): number[] {
  if (max < min) throw new Error("Maximum must be greater than or equal to minimum.");
  const range = max - min + 1;
  if (!allowDuplicates && count > range) throw new Error(`Cannot pick ${count} unique numbers from a range of ${range}.`);
  if (allowDuplicates) return Array.from({ length: count }, () => min + secureRandomInt(range));
  // Partial Fisher-Yates on range indices (ranges are capped by UI).
  const idx = Array.from({ length: range }, (_, i) => i);
  for (let i = 0; i < count; i++) { const j = i + secureRandomInt(range - i); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  return idx.slice(0, count).map(v => v + min);
}
export function makeTeams(participants: string[], teamCount: number): string[][] {
  const clean = dedupeKeepOrder(participants);
  if (teamCount < 1) throw new Error("Team count must be at least 1.");
  const shuffled = shuffleSecure(clean);
  const teams: string[][] = Array.from({ length: teamCount }, () => []);
  shuffled.forEach((p, i) => teams[i % teamCount].push(p));
  return teams;
}
export function pickWinners(participants: string[], winnerCount: number): string[] {
  const clean = dedupeKeepOrder(participants);
  if (winnerCount < 1) throw new Error("Winner count must be at least 1.");
  if (winnerCount > clean.length) throw new Error("Winner count cannot exceed the number of participants.");
  return sampleSecure(clean, winnerCount);
}
/**
 * Wheel geometry (canvas angles: 0° = east, increasing clockwise; the pointer sits at the top = 270°).
 * Segment i spans [rotation + i*seg, rotation + (i+1)*seg].
 */
export function wheelPointerIndex(rotationRad: number, count: number): number {
  if (count < 1) return 0;
  const deg = (rotationRad * 180) / Math.PI;
  const seg = 360 / count;
  return Math.floor(((((270 - deg) % 360) + 360) % 360) / seg) % count;
}
/** Degrees to add so the pointer lands exactly in the middle of segment winIdx, after `extraSpins` full turns. */
export function spinRotation(currentRad: number, winIdx: number, count: number, extraSpins = 5): number {
  const segDeg = 360 / count;
  const centerDeg = winIdx * segDeg + segDeg / 2;
  const targetMod = (((270 - centerDeg) % 360) + 360) % 360;
  const startDeg = (currentRad * 180) / Math.PI;
  let delta = targetMod - (((startDeg % 360) + 360) % 360);
  delta = ((delta % 360) + 360) % 360;
  return 360 * extraSpins + delta;
}
/** Classroom picker: cycle through all students before repeating. */
export class ClassroomPicker {
  private remaining: string[] = [];
  private ever: string[];
  constructor(names: string[]) { this.ever = dedupeKeepOrder(names); this.remaining = shuffleSecure(this.ever); }
  pick(): string | null {
    if (!this.remaining.length) this.remaining = shuffleSecure(this.ever);
    if (!this.remaining.length) return null;
    const i = secureRandomInt(this.remaining.length);
    return this.remaining.splice(i, 1)[0];
  }
  reset(): void { this.remaining = shuffleSecure(this.ever); }
  get remainingCount(): number { return this.remaining.length; }
  get total(): number { return this.ever.length; }
}
