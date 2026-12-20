"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CATEGORIES, TOOLS, type ToolDef } from "@/data/tools";
import { Icon } from "@/components/icon";
import { Logo } from "@/components/logo";
import { SurpriseMe } from "@/components/surprise";
import { track } from "@/lib/analytics";

export { Logo };
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => { setDark(document.documentElement.classList.contains("dark")); }, []);
  return (
    <button type="button" aria-label="Toggle dark mode" className="flex h-9 w-9 items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary"
      onClick={() => { const d = !document.documentElement.classList.contains("dark"); document.documentElement.classList.toggle("dark", d); localStorage.setItem("dt-theme", d ? "dark" : "light"); setDark(d); }}>
      <Icon name={dark ? "light_mode" : "dark_mode"} className="text-[18px]" />
    </button>
  );
}
export function GlobalSearch({ autoFocus = false, big = false, tools = TOOLS, onNavigate, value, onValueChange }: { autoFocus?: boolean; big?: boolean; tools?: ToolDef[]; onNavigate?: () => void; value?: string; onValueChange?: (v: string) => void }) {
  const [internal, setInternal] = useState(""); const [open, setOpen] = useState(false); const [active, setActive] = useState(0);
  const q = value ?? internal;
  const setQ = (v: string) => { if (onValueChange) onValueChange(v); else setInternal(v); };
  const router = useRouter(); const ref = useRef<HTMLDivElement>(null); const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return [];
    return tools.filter(t => t.name.toLowerCase().includes(needle) || t.shortDescription.toLowerCase().includes(needle) || t.keywords.some(k => k.includes(needle)) || CATEGORIES.find(c => c.slug === t.category)?.name.toLowerCase().includes(needle)).slice(0, 8);
  }, [q, tools]);
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc); return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      const typing = el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
      if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) { e.preventDefault(); inputRef.current?.focus(); setOpen(true); }
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  const go = (t: ToolDef) => {
    track("search_result_click", { search_term: q, tool_slug: t.slug, tool_name: t.name });
    setOpen(false); onNavigate?.(); router.push(`/${t.category}/${t.slug}`);
  };
  // Debounced search event (no private input beyond the sanitised term).
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const t = setTimeout(() => track("search_performed", { search_term: term, results_count: results.length }), 600);
    return () => clearTimeout(t);
  }, [q, results.length]);
  // Open the results when the query is set from outside (e.g. the "Try" chips).
  useEffect(() => { if (value !== undefined && value.trim().length >= 2) setOpen(true); }, [value]);
  return (
    <div ref={ref} className="relative w-full">
      <Icon name="search" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[18px] text-on-surface-variant" />
      <input ref={inputRef} value={q} autoFocus={autoFocus} onChange={e => { setQ(e.target.value); setOpen(true); setActive(0); }}
        onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === "ArrowDown") { e.preventDefault(); setActive(i => Math.min(i + 1, Math.max(results.length - 1, 0))); }
          else if (e.key === "ArrowUp") { e.preventDefault(); setActive(i => Math.max(i - 1, 0)); }
          else if (e.key === "Enter" && results[active]) { e.preventDefault(); go(results[active]); }
          else if (e.key === "Escape") setOpen(false);
        }}
        placeholder={big ? "Search tools — try “birthday”, “letters”, or “kilograms”…" : "Search tools…"} aria-label="Search tools"
        className={`w-full rounded-sm border border-outline-variant bg-surface-container-low pl-9 pr-9 font-body text-on-surface outline-none transition placeholder:text-on-surface-variant focus:border-primary focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary/20 ${big ? "py-3.5 text-body-md" : "py-2 text-body-sm"}`} />
      <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded-sm border border-outline-variant bg-surface-container-lowest px-1.5 py-0.5 font-mono text-label-sm text-on-surface-variant sm:inline-block">/</kbd>
      {open && q.trim().length >= 2 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded border border-outline-variant bg-surface-container-lowest shadow-lg">
          {results.length ? (
            <ul role="listbox" aria-label="Search results" className="divide-y divide-outline-variant">
              {results.map((t, i) => (
                <li key={t.slug} role="option" aria-selected={i === active}>
                  <button type="button" onClick={() => go(t)} onMouseEnter={() => setActive(i)}
                    className={`block w-full px-gutter-md py-2.5 text-left ${i === active ? "bg-secondary-container" : "hover:bg-surface-container-low"}`}>
                    <span className="block font-body text-label-lg text-on-surface">{t.name}</span>
                    <span className="block truncate font-body text-body-sm text-on-surface-variant">{CATEGORIES.find(c => c.slug === t.category)?.name} · {t.shortDescription}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-gutter-md py-5 text-center">
              <p className="font-body text-body-md text-on-surface">No tools found for “{q}”</p>
              <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Try “age”, “word”, “wheel” or “grams”.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
const NAV = [["All Tools", "/tools"], ["Categories", "/categories"], ["About", "/about"], ["Contact", "/contact"]] as const;
export function Header({ tools = TOOLS }: { tools?: ToolDef[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname = usePathname();
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-gutter-lg px-gutter-md lg:px-page-margin">
          <div className="flex items-center gap-gutter-xl">
            <Logo />
            <nav className="hidden items-center gap-gutter-lg md:flex" aria-label="Primary">
              {NAV.map(([label, href]) => {
                const isActive = pathname === href || pathname.startsWith(href + "/");
                return (
                  <Link key={href} href={href} aria-current={isActive ? "page" : undefined}
                    className={`font-body text-label-lg transition-colors duration-state-change ${isActive ? "text-primary" : "text-on-surface-variant hover:text-primary"}`}>
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-gutter-sm">
            <div className="hidden w-64 sm:block lg:w-72"><GlobalSearch tools={tools} /></div>
            <button type="button" onClick={() => setSearchOpen(true)} aria-label="Search tools" className="flex h-9 w-9 items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface sm:hidden">
              <Icon name="search" className="text-[18px]" />
            </button>
            <div className="hidden lg:block"><SurpriseMe tools={tools} variant="secondary" size="md" label="Surprise me" /></div>
            <ThemeToggle />
            <button type="button" className="flex h-9 w-9 items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest text-on-surface md:hidden" aria-label="Open menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <Icon name={menuOpen ? "close" : "menu"} className="text-[20px]" />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav className="border-t border-outline-variant px-gutter-md py-gutter-md md:hidden" aria-label="Mobile">
            <ul className="grid gap-gutter-xs">
              {NAV.map(([label, href]) => <li key={href}><Link href={href} onClick={() => setMenuOpen(false)} className="block rounded-sm px-gutter-sm py-2 font-body text-label-lg text-on-surface hover:bg-surface-container-low">{label}</Link></li>)}
              <li className="px-gutter-sm pt-gutter-sm font-mono text-label-sm uppercase text-on-surface-variant">Categories</li>
              {CATEGORIES.map(c => <li key={c.slug}><Link href={`/${c.slug}`} onClick={() => setMenuOpen(false)} className="block rounded-sm px-gutter-sm py-2 font-body text-label-lg text-on-surface hover:bg-surface-container-low">{c.name}</Link></li>)}
            </ul>
          </nav>
        )}
      </header>

      {searchOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 p-4" onClick={() => setSearchOpen(false)}>
          <div className="mx-auto mt-16 max-w-xl rounded border border-outline-variant bg-surface-container-lowest p-gutter-md" onClick={e => e.stopPropagation()}>
            <div className="mb-gutter-sm flex items-center justify-between">
              <p className="font-mono text-label-sm uppercase text-on-surface-variant">Search</p>
              <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close search" className="flex h-8 w-8 items-center justify-center rounded-sm bg-surface-container"><Icon name="close" className="text-[18px]" /></button>
            </div>
            <GlobalSearch autoFocus tools={tools} onNavigate={() => setSearchOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
export function Footer({ tools = TOOLS, contactEmail = "" }: { tools?: ToolDef[]; contactEmail?: string }) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest">
      <div className="mx-auto grid max-w-7xl gap-gutter-xl px-gutter-md py-section-md sm:grid-cols-2 lg:grid-cols-4 lg:px-page-margin">
        <div className="flex flex-col gap-gutter-md">
          <Logo />
          <p className="font-body text-body-sm text-on-surface-variant">Everyday tools. One simple destination. Free calculators, word tools, name generators, random wheels, and converters — no sign-up, no paywalls.</p>
          <div className="inline-flex items-center gap-gutter-xs">
            <span className="h-2 w-2 rounded-full bg-success" aria-hidden />
            <span className="font-mono text-label-sm uppercase text-on-surface-variant">All tools free · inputs stay on your device</span>
          </div>
        </div>
        <nav aria-label="Tool categories" className="flex flex-col gap-gutter-sm">
          <span className="font-mono text-label-sm uppercase text-on-surface-variant">Categories</span>
          <ul className="flex flex-col gap-gutter-xs">
            {CATEGORIES.map(c => <li key={c.slug}><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href={`/${c.slug}`}>{c.name}</Link></li>)}
            <li><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href="/tools">All Tools</Link></li>
          </ul>
        </nav>
        <nav aria-label="Popular tools" className="flex flex-col gap-gutter-sm">
          <span className="font-mono text-label-sm uppercase text-on-surface-variant">Popular tools</span>
          <ul className="flex flex-col gap-gutter-xs">
            {tools.filter(t => t.popular).map(t => <li key={t.slug}><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href={`/${t.category}/${t.slug}`}>{t.name}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Company" className="flex flex-col gap-gutter-sm">
          <span className="font-mono text-label-sm uppercase text-on-surface-variant">DailyTools</span>
          <ul className="flex flex-col gap-gutter-xs">
            <li><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href="/about">About Us</Link></li>
            <li><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href="/contact">Contact</Link></li>
            <li><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href="/privacy-policy">Privacy Policy</Link></li>
            <li><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href="/terms">Terms of Service</Link></li>
            <li><Link className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href="/cookie-policy">Cookie Policy</Link></li>
            <li><button type="button" onClick={() => window.dispatchEvent(new Event("dt-open-consent"))} className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary">Cookie preferences</button></li>
            {contactEmail && <li><a className="font-body text-body-sm text-on-surface transition-colors duration-state-change hover:text-primary" href={`mailto:${contactEmail}`}>{contactEmail}</a></li>}
          </ul>
        </nav>
      </div>
      <div className="border-t border-outline-variant">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-gutter-md px-gutter-md py-gutter-md sm:flex-row lg:px-page-margin">
          <p className="font-body text-body-sm text-on-surface-variant">© {year} DailyTools. All rights reserved.</p>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="inline-flex items-center gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-low px-3 py-1.5 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">
            <Icon name="arrow_upward" className="text-[16px]" /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
