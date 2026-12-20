"use client";
import { trackToolEvent } from "@/lib/analytics";
import { recordToolActivity, useSettledActivity } from "@/lib/tool-usage";
import { Icon } from "@/components/icon";
import { useEffect, useMemo, useState } from "react";
import { Button, CopyButton, Input, Label, Select, WinnerBanner } from "@/components/ui";
import { CONVERTERS, convert, unitLabel } from "@/lib/converters";
import { formatNumber } from "@/lib/utils";

export function ConverterTool({ defId }: { defId: string }) {
  const def = CONVERTERS[defId];
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState(def.units[0].id);
  const [to, setTo] = useState(def.units[1]?.id ?? def.units[0].id);
  const [spin, setSpin] = useState(false);
  const [interactions, setInteractions] = useState(0);
  const num = Number.parseFloat(value);
  const result = useMemo(() => (value.trim() === "" || isNaN(num) ? NaN : convert(defId, num, from, to)), [defId, value, num, from, to]);
  // Only deliberate user interactions count as conversions — loading the page never does.
  const touch = () => setInteractions(n => n + 1);
  const swap = () => { setFrom(to); setTo(from); setSpin(s => !s); touch(); };
  const fromUnit = def.units.find(u => u.id === from);
  useSettledActivity(() => {
    if (!isFinite(result) || value.trim() === "") return;
    recordToolActivity(); trackToolEvent("unit_converted"); trackToolEvent("tool_result");
  }, [interactions], 700);
  const toUnit = def.units.find(u => u.id === to);
  useEffect(() => {
    const defaults: Record<string, [string, string]> = {
      length: ["ft", "cm"], weight: ["kg", "lb"], temperature: ["c", "f"], speed: ["kmh", "mph"], area: ["acre", "ha"],
      volume: ["l", "usgal"], time: ["h", "min"], data: ["GB", "MB"], pressure: ["psi", "bar"],
    };
    const d = defaults[defId]; if (d) { setFrom(d[0]); setTo(d[1]); }
  }, [defId]);
  return (
    <div className="surface p-5 sm:p-7">
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_auto_1fr_auto]">
        <div>
          <Label htmlFor="cv-val">Amount</Label>
          <div className="relative">
            <Input id="cv-val" type="number" inputMode="decimal" step="any" value={value} onChange={e => { setValue(e.target.value); touch(); }} className="pr-16 text-base font-semibold" />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-on-surface-variant">{fromUnit?.symbol}</span>
          </div>
        </div>
        <div>
          <Label htmlFor="cv-from">From</Label>
          <Select id="cv-from" value={from} onChange={e => { setFrom(e.target.value); touch(); }}>{def.units.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}</Select>
        </div>
        <div>
          <Label htmlFor="cv-to">To</Label>
          <Select id="cv-to" value={to} onChange={e => { setTo(e.target.value); touch(); }}>{def.units.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}</Select>
        </div>
        <Button type="button" variant="secondary" onClick={swap} aria-label="Swap units" className="mb-0.5 h-[46px]">
          <Icon name="swap_horiz" className={`h-4 w-4 transition-transform duration-300 ${spin ? "rotate-180" : ""}`} /> Swap
        </Button>
      </div>

      <div className="mt-6">
        <WinnerBanner label="Result" value={<>{isFinite(result) ? formatNumber(result) : "—"} <span className="text-xl font-semibold text-on-surface-variant">{toUnit?.symbol}</span></>}>
          <CopyButton text={() => isFinite(result) ? `${value} ${unitLabel(defId, from)} = ${formatNumber(result, 8)} ${unitLabel(defId, to)}` : ""} label="Copy result" />
          <Button variant="secondary" size="sm" onClick={() => setValue("1")}>Clear</Button>
        </WinnerBanner>
        <p className="mt-3 text-sm text-on-surface-variant">{value || "0"} {unitLabel(defId, from)} = {isFinite(result) ? formatNumber(result, 8) : "—"} {unitLabel(defId, to)}</p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded bg-surface-container-low p-4">
          <Icon name="calculate" className="mt-0.5 text-[16px] shrink-0 text-on-surface-variant" />
          <p className="text-sm leading-relaxed text-on-surface-variant"><strong className="font-semibold text-on-surface">Formula:</strong> {def.formula}</p>
        </div>
        {def.note && (
          <div className="flex items-start gap-3 rounded bg-surface-container-low p-4">
            <Icon name="info" className="mt-0.5 text-[16px] shrink-0 text-on-surface-variant" />
            <p className="text-sm leading-relaxed text-on-surface"><strong className="font-semibold">Note:</strong> {def.note}</p>
          </div>
        )}
      </div>

      <div className="mt-6">
        <p className="font-mono text-label-sm uppercase text-on-surface-variant">Common conversions — tap to load</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {def.examples.map(([v, f, t], i) => (
            <button key={i} type="button" onClick={() => { setValue(String(v)); setFrom(f); setTo(t); touch(); }}
              className="rounded-full bg-surface-container-low px-4 py-2 text-xs font-semibold text-on-surface transition hover:-translate-y-0.5 hover:bg-surface-container">
              {v} {unitLabel(defId, f)} → <span className="text-primary">{formatNumber(convert(defId, v, f, t), 4)}</span> {unitLabel(defId, t)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
