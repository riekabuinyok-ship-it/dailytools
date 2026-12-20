"use client";
import { useState } from "react";
import { GlobalSearch } from "@/components/layout";
import type { ToolDef } from "@/data/tools";

const CHIPS = ["birthday", "letters", "random winner", "kilograms"];

/** Hero search field with quick-try chips. */
export function HeroSearch({ tools }: { tools: ToolDef[] }) {
  const [q, setQ] = useState("");
  return (
    <div className="flex max-w-xl flex-col gap-gutter-sm">
      <GlobalSearch big autoFocus tools={tools} value={q} onValueChange={setQ} />
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <span className="font-mono text-label-sm uppercase text-on-surface-variant">Try:</span>
        {CHIPS.map(c => (
          <button key={c} type="button" onClick={() => setQ(c)}
            className="rounded-full border border-outline-variant bg-surface-container-low px-2.5 py-1 font-mono text-label-sm text-on-surface-variant transition-colors duration-state-change hover:bg-secondary-container hover:text-on-secondary-container">
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
