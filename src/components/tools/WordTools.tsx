"use client";
import { trackToolEvent } from "@/lib/analytics";
import { recordToolActivity, useSettledActivity } from "@/lib/tool-usage";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, Checkbox, CopyButton, Input, Label, ResultList, Select, Stat } from "@/components/ui";
import { anagramWords, findPatternWords, indexByLength, loadDictionary, scrabbleScore, twoWordAnagrams, unscrambleWords, wordCount } from "@/lib/words";
import { randomWords } from "@/lib/names";

function useDictionary() {
  const [dict, setDict] = useState<string[] | null>(null); const [error, setError] = useState("");
  useEffect(() => { loadDictionary().then(setDict).catch(() => setError("Dictionary could not be loaded. Please check your connection and reload.")); }, []);
  const byLength = useMemo(() => dict ? indexByLength(dict) : null, [dict]);
  return { dict, byLength, error };
}
function DictStatus({ error, ready }: { error: string; ready: boolean }) {
  if (error) return <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">{error}</p>;
  if (!ready) return <p className="mb-3 text-sm text-on-surface-variant">Loading dictionary…</p>;
  return null;
}
export function WordUnscrambler() {
  const { dict, error } = useDictionary();
  const [letters, setLetters] = useState(""); const [blanks, setBlanks] = useState(0);
  const [minLen, setMinLen] = useState(2); const [maxLen, setMaxLen] = useState(15);
  const [sort, setSort] = useState<"length" | "alpha" | "score">("length");
  const [results, setResults] = useState<string[]>([]);
  const run = () => { if (dict) { const found = unscrambleWords(dict, letters, { blanks, minLength: minLen, maxLength: maxLen || undefined, sort }); setResults(found); recordToolActivity({ results: found.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } };
  return <Card><DictStatus error={error} ready={!!dict} />
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="wu-letters">Your letters</Label><Input id="wu-letters" value={letters} onChange={e => setLetters(e.target.value)} placeholder="e.g. AEPLP" maxLength={15} /></div>
      <div><Label htmlFor="wu-blanks">Blank tiles</Label><Input id="wu-blanks" type="number" min={0} max={3} value={blanks} onChange={e => setBlanks(+e.target.value || 0)} /></div>
      <div><Label htmlFor="wu-min">Minimum length</Label><Input id="wu-min" type="number" min={2} max={15} value={minLen} onChange={e => setMinLen(+e.target.value || 2)} /></div>
      <div><Label htmlFor="wu-max">Maximum length</Label><Input id="wu-max" type="number" min={2} max={15} value={maxLen} onChange={e => setMaxLen(+e.target.value || 15)} /></div>
      <div><Label htmlFor="wu-sort">Sort by</Label><Select id="wu-sort" value={sort} onChange={e => setSort(e.target.value as any)}><option value="length">Longest first</option><option value="alpha">Alphabetical</option><option value="score">Scrabble score</option></Select></div>
    </div>
    <div className="mt-4 flex gap-2"><Button onClick={run} disabled={!dict || !letters.trim()}>Find words</Button><Button variant="secondary" onClick={() => { setLetters(""); setResults([]); }}>Clear</Button></div>
    <div className="mt-5">{results.length ? <ResultList items={results} /> : <p className="text-sm text-on-surface-variant">Enter letters and press “Find words”. Results come from a real dictionary — nothing is invented.</p>}</div>
  </Card>;
}
export function WordFinder() {
  const { dict, error } = useDictionary();
  const [pattern, setPattern] = useState(""); const [starts, setStarts] = useState(""); const [ends, setEnds] = useState("");
  const [contains, setContains] = useState(""); const [length, setLength] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const run = () => { if (dict) { const found = findPatternWords(dict, { pattern: pattern.toLowerCase().replace(/[^a-z.?_*]/g, ""), startsWith: starts, endsWith: ends, contains, length: length ? +length : null }); setResults(found); recordToolActivity({ results: found.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } };
  return <Card><DictStatus error={error} ready={!!dict} />
    <p className="mb-3 text-sm text-on-surface-variant">Use <code>?</code> or <code>_</code> for unknown letters in the pattern.</p>
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="wf-pattern">Pattern (e.g. A__E)</Label><Input id="wf-pattern" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="A__E" /></div>
      <div><Label htmlFor="wf-len">Exact length (optional)</Label><Input id="wf-len" type="number" min={1} max={20} value={length} onChange={e => setLength(e.target.value)} /></div>
      <div><Label htmlFor="wf-starts">Starts with</Label><Input id="wf-starts" value={starts} onChange={e => setStarts(e.target.value)} /></div>
      <div><Label htmlFor="wf-ends">Ends with</Label><Input id="wf-ends" value={ends} onChange={e => setEnds(e.target.value)} /></div>
      <div><Label htmlFor="wf-contains">Contains</Label><Input id="wf-contains" value={contains} onChange={e => setContains(e.target.value)} /></div>
    </div>
    <div className="mt-4"><Button onClick={run} disabled={!dict}>Search</Button></div>
    <div className="mt-5"><ResultList items={results} /></div></Card>;
}
export function AnagramSolver() {
  const { dict, error } = useDictionary();
  const [text, setText] = useState(""); const [results, setResults] = useState<string[]>([]); const [phrase, setPhrase] = useState(false);
  const run = () => { if (!dict) return; const single = anagramWords(dict, text); const found = phrase ? [...single, ...twoWordAnagrams(dict, text)] : single; setResults(found); recordToolActivity({ results: found.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); };
  return <Card><DictStatus error={error} ready={!!dict} />
    <Label htmlFor="an-text">Word or phrase</Label>
    <Input id="an-text" value={text} onChange={e => setText(e.target.value)} placeholder="e.g. LISTEN" />
    <label className="mt-3 flex items-center gap-2 text-sm"><Checkbox id="an-phrase" checked={phrase} onChange={(e: any) => setPhrase(e.target.checked)} /> Also show two-word anagrams (short inputs)</label>
    <div className="mt-4 flex gap-2"><Button onClick={run} disabled={!dict || !text.trim()}>Find anagrams</Button></div>
    <p className="mt-2 text-xs text-on-surface-variant">Spaces and punctuation are ignored. Two-word results are capped for speed.</p>
    <div className="mt-5"><ResultList items={results} /></div></Card>;
}
export function WordCounter() {
  const [text, setText] = useState("");
  const c = useMemo(() => wordCount(text), [text]);
  const mins = (m: number) => m < 0.05 && c.words > 0 ? "<1 min" : `${m.toFixed(1)} min`;
  // One analysis per settled edit — typing continuously is not counted as many analyses.
  useSettledActivity(() => { if (c.words > 0) { recordToolActivity({ wordsCounted: c.words }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } }, [text], 1000);
  return <Card>
    <Label htmlFor="wc-text">Your text</Label>
    <textarea id="wc-text" value={text} onChange={e => setText(e.target.value)} rows={8} placeholder="Start typing or paste text…" className="w-full rounded border border-outline-variant bg-surface px-4 py-3 text-sm text-on-surface shadow-sm outline-none transition placeholder:text-on-surface-variant/70 focus:border-ink focus:ring-4 focus:ring-ink/5" />
    <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <Stat label="Words" value={c.words} /><Stat label="Characters" value={c.characters} /><Stat label="Chars (no spaces)" value={c.charactersNoSpaces} />
      <Stat label="Sentences" value={c.sentences} /><Stat label="Paragraphs" value={c.paragraphs} /><Stat label="Reading time" value={mins(c.readingMinutes)} /><Stat label="Speaking time" value={mins(c.speakingMinutes)} />
    </div>
    <div className="mt-4 flex gap-2"><CopyButton text={text} label="Copy text" /><Button variant="secondary" onClick={() => setText("")}>Clear</Button></div>
  </Card>;
}
export function RandomWordGenerator() {
  const { dict } = useDictionary();
  const [count, setCount] = useState(10); const [length, setLength] = useState(""); const [pos, setPos] = useState<"any" | "noun" | "verb" | "adjective">("any");
  const [results, setResults] = useState<string[]>([]);
  const run = () => { const generated = randomWords(count, length ? +length : null, pos, dict ?? undefined); setResults(generated); recordToolActivity({ results: generated.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result"); };
  return <Card>
    <div className="grid gap-3 sm:grid-cols-3">
      <div><Label htmlFor="rw-count">How many?</Label><Input id="rw-count" type="number" min={1} max={100} value={count} onChange={e => setCount(Math.max(1, +e.target.value || 1))} /></div>
      <div><Label htmlFor="rw-len">Length (blank = any)</Label><Input id="rw-len" type="number" min={2} max={15} value={length} onChange={e => setLength(e.target.value)} placeholder="Any" /></div>
      <div><Label htmlFor="rw-pos">Part of speech</Label><Select id="rw-pos" value={pos} onChange={e => setPos(e.target.value as any)}><option value="any">Any (dictionary)</option><option value="noun">Nouns</option><option value="verb">Verbs</option><option value="adjective">Adjectives</option></Select></div>
    </div>
    <div className="mt-4"><Button onClick={run} disabled={pos === "any" && !dict}>Generate</Button></div>
    <div className="mt-5"><ResultList items={results} /></div></Card>;
}
export function CrosswordSolver() {
  const { dict, byLength, error } = useDictionary();
  const [pattern, setPattern] = useState("");
  const results = useMemo(() => {
    if (!dict || !byLength || pattern.replace(/[^a-z.?_*]/gi, "").length < 2) return [];
    const p = pattern.toLowerCase();
    return findPatternWords(byLength.get(p.length) ?? [], { pattern: p });
  }, [dict, byLength, pattern]);
  // A search is recorded once the typed pattern settles (never on page load).
  useSettledActivity(() => {
    if (pattern.replace(/[^a-z.?_*]/gi, "").length < 2) return;
    recordToolActivity({ results: results.length }); trackToolEvent("tool_use"); trackToolEvent("tool_result");
  }, [pattern], 1000);
  return <Card><DictStatus error={error} ready={!!dict} />
    <Label htmlFor="cw-pattern">Pattern — letters you know, ? for blanks</Label>
    <Input id="cw-pattern" value={pattern} onChange={e => setPattern(e.target.value)} placeholder="e.g. C_T or ?AR?ON" maxLength={20} />
    <div className="mt-5"><ResultList items={results} empty="Type a pattern of at least 2 characters (e.g. C_T) to see matches." /></div></Card>;
}
export function ScrabbleWordFinder() {
  const { dict, error } = useDictionary();
  const [rack, setRack] = useState(""); const [blanks, setBlanks] = useState(0);
  const [results, setResults] = useState<{ word: string; score: number }[]>([]);
  const run = () => {
    if (!dict) return;
    const words = unscrambleWords(dict, rack, { blanks, minLength: 2, sort: "score" });
    setResults(words.map(w => ({ word: w, score: scrabbleScore(w, rack.toLowerCase()) })).sort((a, b) => b.score - a.score || a.word.localeCompare(b.word)));
    recordToolActivity({ results: words.length });
    trackToolEvent("tool_use"); trackToolEvent("tool_result");
  };
  return <Card><DictStatus error={error} ready={!!dict} />
    <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
      <div><Label htmlFor="sc-rack">Your rack letters</Label><Input id="sc-rack" value={rack} onChange={e => setRack(e.target.value)} placeholder="e.g. AEINRTZ" maxLength={15} /></div>
      <div><Label htmlFor="sc-blanks">Blank tiles</Label><Input id="sc-blanks" type="number" min={0} max={3} value={blanks} onChange={e => setBlanks(+e.target.value || 0)} /></div>
    </div>
    <div className="mt-4"><Button onClick={run} disabled={!dict || !rack.trim()}>Find best plays</Button></div>
    <p className="mt-2 text-xs text-on-surface-variant">Standard English Scrabble letter values; letters played from blanks score 0. The word list is a general English dictionary, not the official tournament word list — check legality for competitive play.</p>
    {results.length > 0 && <div className="mt-5">
      <div className="mb-2 flex items-center justify-between"><p className="text-sm font-medium">{results.length} words found</p><CopyButton text={() => results.map(r => `${r.word} (${r.score})`).join("\n")} label="Copy all" /></div>
      <div className="flex max-h-96 flex-wrap gap-1.5 overflow-y-auto">
        {results.map(r => <span key={r.word} className="inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3 py-1.5 text-sm font-medium text-on-surface">{r.word} <span className="rounded-full bg-surface-container px-1.5 text-xs font-bold text-on-surface">{r.score}</span></span>)}
      </div></div>}
  </Card>;
}
