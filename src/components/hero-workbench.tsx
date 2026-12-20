"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { wordCount } from "@/lib/words";
import { ageBetween, parseDateInput } from "@/lib/age";
import { convert } from "@/lib/converters";
import { Icon } from "@/components/icon";

type Tab = "word" | "age" | "unit";
const TABS: { id: Tab; label: string }[] = [{ id: "word", label: "Words" }, { id: "age", label: "Age" }, { id: "unit", label: "Units" }];

function Tile({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-sm">
      <span className="block font-mono text-label-sm text-on-surface-variant">{label}</span>
      <span className={`font-headline text-headline-md tabular-nums ${accent ? "text-primary" : "text-on-surface"}`}>{value}</span>
    </div>
  );
}

/** Live tool preview shown in the hero — real calculations, no server round-trips. */
export function HeroWorkbench({ toolCount }: { toolCount: number }) {
  const [tab, setTab] = useState<Tab>("word");
  const [text, setText] = useState("DailyTools runs 36 fast, private utilities directly inside your browser with zero sign-up required.");
  const [dob, setDob] = useState("1996-05-14");
  const [km, setKm] = useState("10");

  const counts = useMemo(() => wordCount(text), [text]);
  const readSeconds = counts.words === 0 ? "0s" : `${Math.max(1, Math.ceil((counts.words / 200) * 60))}s`;
  const age = useMemo(() => {
    const d = parseDateInput(dob);
    if (!d) return null;
    try { return ageBetween(d, new Date()); } catch { return null; }
  }, [dob]);
  const miles = useMemo(() => convert("length", Number.parseFloat(km) || 0, "km", "mi"), [km]);

  return (
    <article className="flex flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface p-gutter-lg">
      <header className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <span className="h-2.5 w-2.5 rounded-full bg-success" aria-hidden />
          <span className="font-mono text-label-sm uppercase text-on-surface">Interactive Workbench</span>
        </div>
        <div role="tablist" aria-label="Quick tool preview" className="inline-flex items-center gap-1 rounded-sm border border-outline-variant bg-surface-container p-1">
          {TABS.map(t => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
              className={`rounded-sm px-2.5 py-1 font-mono text-label-sm transition-colors duration-state-change ${tab === t.id ? "bg-primary text-on-primary" : "text-on-surface-variant hover:text-on-surface"}`}>
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {tab === "word" && (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">Word Counter</h2>
            <span className="font-mono text-label-sm text-secondary">LIVE PREVIEW</span>
          </div>
          <label htmlFor="live-word-input" className="sr-only">Text to count</label>
          <textarea id="live-word-input" rows={4} value={text} onChange={e => setText(e.target.value)}
            className="w-full resize-none rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-md font-body text-body-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
          <div className="grid grid-cols-3 gap-gutter-sm">
            <Tile label="WORDS" value={String(counts.words)} accent />
            <Tile label="CHARS" value={String(counts.characters)} />
            <Tile label="READ" value={readSeconds} />
          </div>
        </div>
      )}

      {tab === "age" && (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">Age Calculator</h2>
            <span className="font-mono text-label-sm text-secondary">LIVE PREVIEW</span>
          </div>
          <label htmlFor="live-age-input" className="flex flex-col gap-gutter-xs">
            <span className="font-body text-label-lg text-on-surface">Date of birth</span>
            <input id="live-age-input" type="date" value={dob} onChange={e => setDob(e.target.value)}
              className="w-full rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5 font-mono text-mono-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
          </label>
          <div className="grid grid-cols-3 gap-gutter-sm">
            <Tile label="YEARS" value={age ? String(age.years) : "—"} accent />
            <Tile label="MONTHS" value={age ? String(age.months) : "—"} />
            <Tile label="DAYS" value={age ? String(age.days) : "—"} />
          </div>
          {age && <p className="font-body text-body-sm text-on-surface-variant">{age.totalDays.toLocaleString()} days lived in total.</p>}
        </div>
      )}

      {tab === "unit" && (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-title-lg text-on-surface">Length Converter</h2>
            <span className="font-mono text-label-sm text-secondary">LIVE PREVIEW</span>
          </div>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label htmlFor="live-unit-val" className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-on-surface">Kilometers</span>
              <input id="live-unit-val" type="number" value={km} onChange={e => setKm(e.target.value)}
                className="w-full rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5 font-mono text-mono-md text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" />
            </label>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-lg text-on-surface">Miles</span>
              <div className="w-full rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-2.5 font-mono text-mono-md tabular-nums text-primary">
                {miles.toFixed(2)} mi
              </div>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-sm">
            <span className="font-mono text-label-sm text-on-surface-variant">METERS EQUIVALENT</span>
            <span className="font-mono text-mono-md tabular-nums text-on-surface">{Math.round((Number.parseFloat(km) || 0) * 1000).toLocaleString()} m</span>
          </div>
        </div>
      )}

      <footer className="flex items-center justify-between border-t border-outline-variant pt-gutter-sm">
        <span className="font-body text-body-sm text-on-surface-variant">No server round-trips</span>
        <Link href="/tools" className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-primary hover:underline">
          Explore all {toolCount} <Icon name="arrow_downward" className="text-[16px]" />
        </Link>
      </footer>
    </article>
  );
}
