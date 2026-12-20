"use client";
import { useEffect, useMemo, useState } from "react";
import { CATEGORIES, TOOLS, type CategoryDef, type ToolDef } from "@/data/tools";
import { ToolCard } from "@/components/extras";
import { Icon } from "@/components/icon";
import { Input, Segmented } from "@/components/ui";
import { track } from "@/lib/analytics";

const SHORT: Record<string, string> = {
  "word-tools": "Word", "age-calculators": "Age", "name-generators": "Names", "random-wheels": "Wheels", "unit-converters": "Converters",
};

export function ToolExplorer({ tools = TOOLS, categories = CATEGORIES, initialQuery = "" }: { tools?: ToolDef[]; categories?: CategoryDef[]; initialQuery?: string }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState("all");
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return tools.filter(t => (cat === "all" || t.category === cat) && (!needle || t.name.toLowerCase().includes(needle) || t.shortDescription.toLowerCase().includes(needle) || t.keywords.some(k => k.includes(needle)) || categories.find(c => c.slug === t.category)?.name.toLowerCase().includes(needle)));
  }, [q, cat, tools, categories]);
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const t = setTimeout(() => track("search_performed", { search_term: term, results_count: filtered.length }), 800);
    return () => clearTimeout(t);
  }, [q, filtered.length]);
  const options = useMemo(() => [
    { value: "all", label: "All", count: tools.length },
    ...categories.map(c => ({ value: c.slug, label: SHORT[c.slug] ?? c.name, count: tools.filter(t => t.category === c.slug).length })),
  ], [tools, categories]);

  return (
    <div>
      <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
        <Segmented options={options} value={cat} onChange={setCat} ariaLabel="Filter tools by category" />
        <label className="relative flex w-full items-center lg:w-72">
          <span className="sr-only">Filter tools</span>
          <Icon name="search" className="pointer-events-none absolute left-3 text-[18px] text-on-surface-variant" />
          <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Filter tools…" aria-label="Filter tools" className="pl-9" />
        </label>
      </div>

      <p className="mb-gutter-md font-mono text-mono-md tabular-nums text-on-surface-variant">Showing {filtered.length} of {tools.length} tools</p>

      {filtered.length ? (
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">{filtered.map(t => <ToolCard key={t.slug} tool={t} />)}</div>
      ) : (
        <div className="flex flex-col items-center gap-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-section-md text-center">
          <Icon name="search_off" className="text-[36px] text-on-surface-variant" />
          <div>
            <h3 className="font-headline text-title-lg text-on-surface">No matching tools found</h3>
            <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">Try clearing your search or switching back to all {tools.length} tools.</p>
          </div>
          <button type="button" onClick={() => { setCat("all"); setQ(""); }} className="rounded-sm bg-primary px-gutter-md py-2 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container">
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
