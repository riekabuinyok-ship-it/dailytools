export const SCRABBLE_VALUES: Record<string, number> = {
  a:1,b:3,c:3,d:2,e:1,f:4,g:2,h:4,i:1,j:8,k:5,l:1,m:3,n:1,o:1,p:3,q:10,r:1,s:1,t:1,u:1,v:4,w:4,x:8,y:4,z:10,
};
export function scrabbleScore(word: string, rack?: string, blanksUsedLetters?: Set<string>): number {
  // If rack supplied, letters not covered by rack (i.e. played from blanks) score 0.
  let score = 0; const counts: Record<string, number> = {};
  if (rack) for (const ch of rack.toLowerCase()) if (ch >= "a" && ch <= "z") counts[ch] = (counts[ch] ?? 0) + 1;
  for (const ch of word.toLowerCase()) {
    if (rack) {
      if (counts[ch] > 0) { score += SCRABBLE_VALUES[ch] ?? 0; counts[ch]--; }
      // else blank tile: 0
    } else score += SCRABBLE_VALUES[ch] ?? 0;
  }
  return score;
}
export function lettersKey(s: string): string { return s.toLowerCase().replace(/[^a-z]/g, "").split("").sort().join(""); }
export function canForm(word: string, letters: string, blanks: number): boolean {
  const counts: Record<string, number> = {};
  for (const ch of letters.toLowerCase()) if (ch >= "a" && ch <= "z") counts[ch] = (counts[ch] ?? 0) + 1;
  let need = 0;
  for (const ch of word.toLowerCase()) {
    if (counts[ch] > 0) counts[ch]--; else need++;
    if (need > blanks) return false;
  }
  return true;
}
export interface UnscrambleOptions { blanks?: number; minLength?: number; maxLength?: number; sort?: "length" | "alpha" | "score"; }
export function unscrambleWords(dictionary: string[], letters: string, opts: UnscrambleOptions = {}): string[] {
  const clean = letters.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return [];
  const blanks = opts.blanks ?? 0, min = opts.minLength ?? 2, max = opts.maxLength ?? clean.length + blanks;
  const out = dictionary.filter(w => w.length >= min && w.length <= max && canForm(w, clean, blanks));
  const sort = opts.sort ?? "length";
  if (sort === "alpha") out.sort((a, b) => a.localeCompare(b));
  else if (sort === "score") out.sort((a, b) => scrabbleScore(b, clean) - scrabbleScore(a, clean) || b.length - a.length || a.localeCompare(b));
  else out.sort((a, b) => b.length - a.length || a.localeCompare(b));
  return out;
}
export function findPatternWords(dictionary: string[], opts: { pattern?: string; startsWith?: string; endsWith?: string; contains?: string; length?: number | null }): string[] {
  const pattern = (opts.pattern ?? "").toLowerCase();
  const starts = (opts.startsWith ?? "").toLowerCase(), ends = (opts.endsWith ?? "").toLowerCase(), contains = (opts.contains ?? "").toLowerCase();
  const len = opts.length ?? (pattern ? pattern.length : null);
  return dictionary.filter(w => {
    if (len != null && w.length !== len) return false;
    if (pattern) for (let i = 0; i < pattern.length; i++) { const p = pattern[i]; if (p !== "." && p !== "_" && p !== "?" && p !== "*" && w[i] !== p) return false; }
    if (starts && !w.startsWith(starts)) return false;
    if (ends && !w.endsWith(ends)) return false;
    if (contains && !w.includes(contains)) return false;
    return true;
  }).sort((a, b) => a.length - b.length || a.localeCompare(b));
}
export function anagramWords(dictionary: string[], phrase: string): string[] {
  const clean = phrase.toLowerCase().replace(/[^a-z]/g, "");
  if (!clean) return [];
  const key = lettersKey(clean);
  return dictionary.filter(w => w.length === clean.length && lettersKey(w) === key && w !== clean).sort((a, b) => a.localeCompare(b));
}
/** Two-word phrase anagrams (capped). Only for short inputs. */
export function twoWordAnagrams(dictionary: string[], phrase: string, cap = 200): string[] {
  const clean = phrase.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length < 4 || clean.length > 14) return [];
  const pool = dictionary.filter(w => w.length >= 2 && w.length < clean.length && canForm(w, clean, 0));
  const out: string[] = []; const cleanKey = lettersKey(clean);
  outer: for (let i = 0; i < pool.length; i++) {
    for (let j = i + 1; j < pool.length; j++) {
      if (pool[i].length + pool[j].length !== clean.length) continue;
      if (lettersKey(pool[i] + pool[j]) === cleanKey) { out.push(`${pool[i]} ${pool[j]}`); if (out.length >= cap) break outer; }
    }
  }
  return out.sort();
}
export interface WordCount { characters: number; charactersNoSpaces: number; words: number; sentences: number; paragraphs: number; readingMinutes: number; speakingMinutes: number; }
export function wordCount(text: string): WordCount {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
  const sentences = trimmed ? (trimmed.match(/[^.!?]+[.!?]+/g)?.length ?? (words ? 1 : 0)) : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(p => p.trim()).length : 0;
  return {
    characters: text.length, charactersNoSpaces: text.replace(/\s/g, "").length, words, sentences, paragraphs,
    readingMinutes: words / 200, speakingMinutes: words / 130,
  };
}
let dictPromise: Promise<string[]> | null = null;
/** Lazily fetches the bundled dictionary (/words.txt, built from an MIT-licensed word list — see public/words.LICENSE.txt) and caches by length. */
export function loadDictionary(): Promise<string[]> {
  if (!dictPromise) {
    dictPromise = fetch("/words.txt").then(r => { if (!r.ok) throw new Error("Dictionary failed to load"); return r.text(); })
      .then(t => t.split(/\r?\n/).map(w => w.trim().toLowerCase()).filter(w => /^[a-z]+$/.test(w) && w.length <= 20));
  }
  return dictPromise;
}
export function indexByLength(words: string[]): Map<number, string[]> {
  const m = new Map<number, string[]>();
  for (const w of words) { const a = m.get(w.length) ?? []; a.push(w); m.set(w.length, a); }
  return m;
}
