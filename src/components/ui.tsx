"use client";
import { cn } from "@/lib/utils";
import { useState, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type ButtonHTMLAttributes } from "react";
import { copyText } from "@/lib/utils";
import { trackToolEvent } from "@/lib/analytics";
import { Icon } from "@/components/icon";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("panel p-gutter-lg", className)}>{children}</div>;
}
export function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return <label htmlFor={htmlFor} className="mb-gutter-xs block font-body text-label-lg text-on-surface">{children}</label>;
}
const fieldCls = "w-full rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2.5 font-body text-body-md text-on-surface outline-none transition placeholder:text-on-surface-variant focus:border-primary focus:ring-2 focus:ring-primary/20";
export function Input(props: InputHTMLAttributes<HTMLInputElement>) { return <input {...props} className={cn(fieldCls, props.className)} />; }
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) { return <textarea {...props} className={cn(fieldCls, "resize-y leading-relaxed", props.className)} />; }
export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) { return <select {...props} className={cn(fieldCls, "cursor-pointer", props.className)} />; }
export function Checkbox(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input type="checkbox" {...props} className="h-4 w-4 cursor-pointer rounded border-outline-variant accent-[rgb(var(--primary))]" />;
}
const BUTTON_STYLES = {
  primary: "bg-primary text-on-primary hover:bg-primary-container",
  accent: "bg-primary text-on-primary hover:bg-primary-container",
  tertiary: "border border-outline-variant bg-tertiary-container text-on-tertiary-container hover:border-tertiary",
  secondary: "border border-outline-variant bg-surface-container-lowest text-on-surface hover:border-primary hover:text-primary",
  ghost: "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface",
} as const;
const BUTTON_SIZES = { sm: "px-gutter-sm py-1.5 text-label-sm", md: "px-gutter-md py-2 text-label-lg", lg: "px-gutter-lg py-3 text-label-lg" } as const;
export function Button({ children, variant = "primary", size = "md", className, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON_STYLES; size?: keyof typeof BUTTON_SIZES }) {
  return (
    <button {...props} className={cn("inline-flex items-center justify-center gap-gutter-sm rounded-sm font-body font-semibold transition-colors duration-state-change disabled:cursor-not-allowed disabled:opacity-50", BUTTON_STYLES[variant], BUTTON_SIZES[size], className)}>
      {children}
    </button>
  );
}
export function Badge({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "popular"; className?: string }) {
  const tones = {
    neutral: "bg-surface-container text-on-surface-variant",
    popular: "bg-tertiary-container text-on-tertiary-container",
  } as const;
  return <span className={cn("inline-flex items-center rounded-full px-gutter-sm py-gutter-xs font-mono text-label-sm", tones[tone], className)}>{children}</span>;
}
export function Callout({ children, className }: { children: ReactNode; tone?: string; className?: string }) {
  return <div className={cn("rounded-sm border border-outline-variant bg-surface-container-low px-gutter-md py-3 font-body text-body-md text-on-surface", className)}>{children}</div>;
}
/** Horizontal filter tabs (reference "tabs-horizontal" component). */
export function Segmented({ options, value, onChange, ariaLabel }: { options: { value: string; label: string; count?: number }[]; value: string; onChange: (v: string) => void; ariaLabel: string }) {
  return (
    <div className="overflow-x-auto">
      <div role="tablist" aria-label={ariaLabel} className="inline-flex flex-wrap items-center gap-gutter-xs rounded border border-outline-variant bg-surface-container p-gutter-xs">
        {options.map(o => {
          const active = o.value === value;
          return (
            <button key={o.value} type="button" role="tab" aria-selected={active} onClick={() => onChange(o.value)}
              className={cn("inline-flex items-center gap-gutter-xs rounded-sm px-gutter-md py-gutter-sm font-body text-label-lg transition-colors duration-state-change",
                active ? "bg-primary text-on-primary" : "text-on-surface-variant hover:bg-surface-container-lowest hover:text-on-surface")}>
              {o.label}{o.count !== undefined && <span className="font-mono text-label-sm tabular-nums opacity-80">{o.count}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function CopyButton({ text, label = "Copy", className, ariaLabel }: { text: string | (() => string); label?: string; className?: string; ariaLabel?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button type="button" variant="secondary" size="sm" className={className} aria-label={ariaLabel ?? (label || "Copy")}
      onClick={async () => { const t = typeof text === "function" ? text() : text; if (await copyText(t)) { trackToolEvent("tool_copy"); setDone(true); setTimeout(() => setDone(false), 1600); } }}>
      <Icon name={done ? "check" : "content_copy"} className="text-[14px]" /> {done ? "Copied" : label}
    </Button>
  );
}
export function ResultList({ items, empty }: { items: string[]; empty?: string }) {
  if (!items.length) return <p className="rounded-sm border border-outline-variant bg-surface-container-low px-4 py-8 text-center font-body text-body-md text-on-surface-variant">{empty ?? "No results yet. Adjust your input and try again."}</p>;
  return (
    <div>
      <div className="mb-gutter-sm flex items-center justify-between gap-2">
        <p className="font-mono text-label-sm uppercase text-on-surface-variant">{items.length} result{items.length === 1 ? "" : "s"}</p>
        <CopyButton text={() => items.join("\n")} label="Copy all" />
      </div>
      <div className="flex max-h-96 flex-wrap gap-gutter-xs overflow-y-auto pr-1">
        {items.map((w, i) => (
          <span key={i} className="inline-flex items-center gap-1 rounded-sm border border-outline-variant bg-surface-container-lowest px-2.5 py-1 font-body text-body-sm text-on-surface">
            {w}<CopyButton text={w} label="" ariaLabel={`Copy ${w}`} className="border-0 bg-transparent px-1 py-0 hover:bg-transparent" />
          </span>
        ))}
      </div>
    </div>
  );
}
/** Result panel (reference workbench stat tiles). */
export function WinnerBanner({ label = "Result", value, children }: { label?: string; value: ReactNode; children?: ReactNode; dot?: string; tone?: string }) {
  return (
    <div className="animate-pop rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-lg" role="status" aria-live="polite">
      <p className="font-mono text-label-sm uppercase text-on-surface-variant">{label}</p>
      <p className="mt-gutter-xs break-words font-headline text-headline-md text-primary">{value}</p>
      {children && <div className="mt-gutter-md flex flex-wrap items-center gap-gutter-sm">{children}</div>}
    </div>
  );
}
export function Stat({ label, value }: { label: string; value: ReactNode; tone?: string }) {
  return (
    <div className="rounded-sm border border-outline-variant bg-surface-container-lowest p-gutter-sm">
      <p className="font-mono text-label-sm uppercase text-on-surface-variant">{label}</p>
      <p className="mt-1 break-words font-headline text-headline-md text-on-surface tabular-nums">{value}</p>
    </div>
  );
}
