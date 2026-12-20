"use client";
import { trackToolEvent } from "@/lib/analytics";
import { recordToolActivity, useSettledActivity } from "@/lib/tool-usage";
import { Icon } from "@/components/icon";
import { useEffect, useMemo, useState } from "react";
import { Button, Card, Checkbox, CopyButton, Input, Label, ResultList, Select } from "@/components/ui";
import { CULTURE_NAMES } from "@/data/names";
import { babyNames, generateBrandNames, generateBusinessNames, generateFantasyNames, generateGamingNames, generateRandomNames, generateTeamNames, generateUsernames, type Gender } from "@/lib/names";

const FAV_KEY = "dt-baby-favourites";
function Results({ items }: { items: string[] }) {
  useEffect(() => { if (items.length) { recordToolActivity({ results: items.length }); trackToolEvent("name_generated"); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } }, [items]);
  return <div className="mt-5"><ResultList items={items} /></div>;
}
export function RandomNameGenerator() {
  const [count, setCount] = useState(10); const [gender, setGender] = useState<Gender>("any"); const [culture, setCulture] = useState("");
  const [surname, setSurname] = useState(true); const [results, setResults] = useState<string[]>([]);
  const run = () => setResults(generateRandomNames(count, gender, culture || undefined, surname));
  return <Card>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div><Label htmlFor="rn-count">How many?</Label><Input id="rn-count" type="number" min={1} max={100} value={count} onChange={e => setCount(+e.target.value || 1)} /></div>
      <div><Label htmlFor="rn-gender">Gender</Label><Select id="rn-gender" value={gender} onChange={e => setGender(e.target.value as Gender)}><option value="any">Any</option><option value="female">Female</option><option value="male">Male</option><option value="unisex">Unisex</option></Select></div>
      <div><Label htmlFor="rn-culture">Naming style</Label><Select id="rn-culture" value={culture} onChange={e => setCulture(e.target.value)}><option value="">General</option>{Object.keys(CULTURE_NAMES).map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
      <label className="flex items-end gap-2 pb-2 text-sm"><Checkbox checked={surname} onChange={(e: any) => setSurname(e.target.checked)} /> Include surname</label>
    </div>
    <div className="mt-4 flex gap-2"><Button onClick={run}>Generate names</Button><Button variant="secondary" onClick={run} disabled={!results.length}>Regenerate</Button></div>
    <Results items={results} /></Card>;
}
export function BusinessNameGenerator() {
  const [keyword, setKeyword] = useState(""); const [industry, setIndustry] = useState("tech"); const [style, setStyle] = useState<"modern" | "classic" | "playful" | "professional">("modern");
  const [results, setResults] = useState<string[]>([]);
  return <Card>
    <div className="grid gap-3 sm:grid-cols-3">
      <div><Label htmlFor="bn-kw">Keyword(s)</Label><Input id="bn-kw" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="e.g. fox, bloom" /></div>
      <div><Label htmlFor="bn-ind">Industry</Label><Select id="bn-ind" value={industry} onChange={e => setIndustry(e.target.value)}>{["tech", "food", "health", "creative", "finance", "retail", "general"].map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}</Select></div>
      <div><Label htmlFor="bn-style">Style</Label><Select id="bn-style" value={style} onChange={e => setStyle(e.target.value as any)}><option>modern</option><option>classic</option><option>playful</option><option>professional</option></Select></div>
    </div>
    <div className="mt-4 flex gap-2"><Button onClick={() => setResults(generateBusinessNames(keyword, industry, style, 20))}>Generate</Button><Button variant="secondary" onClick={() => setResults(generateBusinessNames(keyword, industry, style, 20))} disabled={!results.length}>More ideas</Button></div>
    <p className="mt-2 text-xs text-on-surface-variant">Rule-based combinations from curated word parts. Domain availability is not checked or claimed.</p>
    <Results items={results} /></Card>;
}
export function BrandNameGenerator() {
  const [keyword, setKeyword] = useState(""); const [industry, setIndustry] = useState("general"); const [results, setResults] = useState<string[]>([]);
  return <Card>
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="br-kw">Keyword</Label><Input id="br-kw" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="e.g. bloom" /></div>
      <div><Label htmlFor="br-ind">Industry</Label><Select id="br-ind" value={industry} onChange={e => setIndustry(e.target.value)}>{["tech", "food", "health", "creative", "finance", "retail", "general"].map(v => <option key={v} value={v}>{v[0].toUpperCase() + v.slice(1)}</option>)}</Select></div>
    </div>
    <div className="mt-4"><Button onClick={() => setResults(generateBrandNames(keyword, industry, 20))}>Generate brand names</Button></div>
    <Results items={results} /></Card>;
}
export function BabyNameGenerator() {
  const [gender, setGender] = useState<"male" | "female" | "unisex">("female");
  const [letter, setLetter] = useState(""); const [length, setLength] = useState("");
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => { try { setFavs(JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]")); } catch {} }, []);
  const list = useMemo(() => babyNames(gender, letter || undefined, length ? +length : null), [gender, letter, length]);
  // Browsing names counts once per settled filter change — never on page load.
  useSettledActivity(() => { if (list.length) { recordToolActivity({ results: list.length }); trackToolEvent("name_generated"); trackToolEvent("tool_use"); trackToolEvent("tool_result"); } }, [gender, letter, length], 900);
  const toggleFav = (n: string) => { const next = favs.includes(n) ? favs.filter(f => f !== n) : [...favs, n]; setFavs(next); localStorage.setItem(FAV_KEY, JSON.stringify(next)); };
  return <Card>
    <div className="grid gap-3 sm:grid-cols-3">
      <div><Label htmlFor="bb-g">Category</Label><Select id="bb-g" value={gender} onChange={e => setGender(e.target.value as any)}><option value="male">Boy names</option><option value="female">Girl names</option><option value="unisex">Unisex names</option></Select></div>
      <div><Label htmlFor="bb-l">First letter</Label><Input id="bb-l" value={letter} onChange={e => setLetter(e.target.value.slice(0, 1))} placeholder="Any" maxLength={1} /></div>
      <div><Label htmlFor="bb-len">Length</Label><Input id="bb-len" type="number" min={2} max={15} value={length} onChange={e => setLength(e.target.value)} placeholder="Any" /></div>
    </div>
    <p className="mt-3 text-sm font-medium">{list.length} names · {favs.length} favourite{favs.length === 1 ? "" : "s"} saved on this device</p>
    <div className="mt-3 flex max-h-96 flex-wrap gap-1.5 overflow-y-auto">
      {list.map(n => <span key={n} className="inline-flex items-center gap-1 rounded-full bg-tertiary-container px-3 py-1.5 text-sm font-medium text-on-surface">
        {n}<button type="button" aria-label={favs.includes(n) ? `Remove ${n} from favourites` : `Save ${n} as favourite`} onClick={() => toggleFav(n)} className="rounded-full p-0.5 hover:bg-surface"><Icon name="favorite" className={`text-[14px] ${favs.includes(n) ? "icon-filled text-primary" : ""}`} /></button>
      </span>)}
      {!list.length && <p className="text-sm text-on-surface-variant">No names match those filters. Try clearing the letter or length.</p>}
    </div>
    {favs.length > 0 && <div className="mt-4"><p className="mb-1 text-sm font-semibold">Your favourites</p><div className="flex items-center gap-2"><p className="text-sm">{favs.join(", ")}</p><CopyButton text={favs.join("\n")} label="Copy favourites" /></div></div>}
  </Card>;
}
export function UsernameGenerator() {
  const [keyword, setKeyword] = useState(""); const [style, setStyle] = useState<any>("playful"); const [numbers, setNumbers] = useState(true); const [symbols, setSymbols] = useState(false);
  const [maxLength, setMaxLength] = useState(""); const [count, setCount] = useState(20); const [results, setResults] = useState<string[]>([]);
  return <Card>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <div><Label htmlFor="un-kw">Preferred keyword</Label><Input id="un-kw" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="e.g. nova" /></div>
      <div><Label htmlFor="un-style">Style</Label><Select id="un-style" value={style} onChange={e => setStyle(e.target.value)}><option value="clean">Clean</option><option value="playful">Playful</option><option value="pro">Professional</option><option value="gamer">Gamer</option></Select></div>
      <div><Label htmlFor="un-count">How many?</Label><Input id="un-count" type="number" min={1} max={100} value={count} onChange={e => setCount(+e.target.value || 1)} /></div>
      <div><Label htmlFor="un-len">Max length (blank = any)</Label><Input id="un-len" type="number" min={4} max={30} value={maxLength} onChange={e => setMaxLength(e.target.value)} /></div>
      <label className="flex items-end gap-2 pb-2 text-sm"><Checkbox checked={numbers} onChange={(e: any) => setNumbers(e.target.checked)} /> Add numbers</label>
      <label className="flex items-end gap-2 pb-2 text-sm"><Checkbox checked={symbols} onChange={(e: any) => setSymbols(e.target.checked)} /> Add a symbol</label>
    </div>
    <div className="mt-4"><Button onClick={() => setResults(generateUsernames(keyword, count, { style, numbers, symbols, maxLength: maxLength ? +maxLength : undefined }))}>Generate usernames</Button></div>
    <Results items={results} /></Card>;
}
export function FantasyNameGenerator() {
  const [type, setType] = useState<any>("character"); const [results, setResults] = useState<string[]>([]);
  return <Card>
    <div className="flex flex-wrap items-end gap-3">
      <div className="min-w-48"><Label htmlFor="fn-type">Name type</Label><Select id="fn-type" value={type} onChange={e => setType(e.target.value)}><option value="character">Fantasy character</option><option value="kingdom">Kingdom</option><option value="city">City</option><option value="medieval">Medieval</option><option value="magical">Magical</option></Select></div>
      <Button onClick={() => setResults(generateFantasyNames(type, 20))}>Generate</Button>
    </div><Results items={results} /></Card>;
}
export function GamingNameGenerator() {
  const [keyword, setKeyword] = useState(""); const [style, setStyle] = useState("clan"); const [results, setResults] = useState<string[]>([]);
  return <Card>
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="gm-kw">Keyword / your name</Label><Input id="gm-kw" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="e.g. Ace" /></div>
      <div><Label htmlFor="gm-style">Style</Label><Select id="gm-style" value={style} onChange={e => setStyle(e.target.value)}><option value="clean">Clean</option><option value="clan">Clan style</option><option value="sweaty">Tagged / “sweaty”</option><option value="numbered">Word + numbers</option></Select></div>
    </div>
    <div className="mt-4"><Button onClick={() => setResults(generateGamingNames(keyword, style, 20))}>Generate gaming names</Button></div>
    <Results items={results} /></Card>;
}
export function TeamNameGenerator() {
  const [context, setContext] = useState("sports"); const [keyword, setKeyword] = useState(""); const [results, setResults] = useState<string[]>([]);
  return <Card>
    <div className="grid gap-3 sm:grid-cols-2">
      <div><Label htmlFor="tm-ctx">Context</Label><Select id="tm-ctx" value={context} onChange={e => setContext(e.target.value)}><option value="sports">Sports</option><option value="school">School</option><option value="work">Workplace</option><option value="competition">Competition</option></Select></div>
      <div><Label htmlFor="tm-kw">Keyword (optional)</Label><Input id="tm-kw" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="e.g. Falcons" /></div>
    </div>
    <div className="mt-4"><Button onClick={() => setResults(generateTeamNames(context, keyword, 20))}>Generate team names</Button></div>
    <Results items={results} /></Card>;
}
