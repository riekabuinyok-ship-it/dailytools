"use client";
import Link from "next/link";
import { CATEGORIES, type ToolDef } from "@/data/tools";
import { CATEGORY_ICON, Icon } from "@/components/icon";
import { useEffect, useRef, useState } from "react";
import { CONSENT_EVENT, hasAdsConsent } from "@/lib/analytics";
import { adsenseClientId } from "@/lib/adsense";

export function CategoryIcon({ slug, className = "text-[20px]" }: { slug: string; className?: string }) {
  return <Icon name={CATEGORY_ICON[slug] ?? "handyman"} className={className} />;
}
/** Interactive tool card (reference "card-interactive"). */
export function ToolCard({ tool }: { tool: ToolDef }) {
  const cat = CATEGORIES.find(c => c.slug === tool.category);
  return (
    <Link href={`/${tool.category}/${tool.slug}`} className="group flex h-full flex-col justify-between gap-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg transition-all duration-state-change ease-state-change hover:-translate-y-0.5 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary">
      <div className="flex flex-col gap-gutter-sm">
        <header className="flex items-start justify-between gap-gutter-md">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-secondary-container text-primary">
            <CategoryIcon slug={tool.category} />
          </span>
          {tool.popular && <span className="rounded-full bg-tertiary-container px-gutter-sm py-gutter-xs font-mono text-label-sm text-on-tertiary-container">POPULAR</span>}
        </header>
        <div>
          <h3 className="font-headline text-title-lg text-on-surface transition-colors duration-state-change group-hover:text-primary">{tool.name}</h3>
          <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">{tool.shortDescription}</p>
        </div>
      </div>
      <footer className="flex items-center justify-between border-t border-surface-container pt-gutter-sm">
        <span className="font-body text-body-sm text-on-surface-variant">{cat?.name}</span>
        <span className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-primary">
          Open tool <Icon name="arrow_forward" className="text-[16px] transition-transform duration-state-change group-hover:translate-x-0.5" />
        </span>
      </footer>
    </Link>
  );
}
/** Google AdSense slot. Renders nothing unless a publisher ID + slot are configured AND advertising consent was given. */
export function AdSlot({ slot, placement }: { slot?: string; placement: string }) {
  const publisher = adsenseClientId(process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID);
  const ref = useRef<HTMLDivElement>(null);
  const [allowed, setAllowed] = useState(false);
  useEffect(() => {
    setAllowed(hasAdsConsent());
    const onChange = () => setAllowed(hasAdsConsent());
    window.addEventListener(CONSENT_EVENT, onChange);
    return () => window.removeEventListener(CONSENT_EVENT, onChange);
  }, []);
  useEffect(() => {
    if (!publisher || !slot || !allowed) return;
    try { ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({}); } catch {}
  }, [publisher, slot, allowed]);
  if (!publisher || !slot || !allowed) return null;
  return (
    <div ref={ref} className="my-gutter-lg overflow-hidden rounded border border-outline-variant p-2 text-center" aria-label={`${placement} advertisement`}>
      <ins className="adsbygoogle" style={{ display: "block" }} data-ad-client={publisher} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </div>
  );
}
export function Analytics() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  if (!id) return null;
  return (
    <>
      <script async src={`https://www.googletagmanager.com/gtag/js?id=${id}`} />
      <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${id}');` }} />
    </>
  );
}
export function AdsenseScript() {
  const publisher = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID;
  if (!publisher) return null;
  return <script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisher}`} crossOrigin="anonymous" />;
}
/** Privacy-conscious usage ping: only an opaque random session id in localStorage, no tool inputs. */
export function UsagePing({ toolSlug }: { toolSlug: string }) {
  useEffect(() => {
    try {
      let sid = localStorage.getItem("dt-session");
      if (!sid) { sid = crypto.randomUUID(); localStorage.setItem("dt-session", sid); }
      fetch("/api/usage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ slug: toolSlug, sessionId: sid }), keepalive: true }).catch(() => {});
    } catch {}
  }, [toolSlug]);
  return null;
}
export const FAV_KEY = "dt-favourites";
export function useFavourites() {
  return {
    get(): string[] { try { return JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]"); } catch { return []; } },
    toggle(slug: string): string[] {
      const cur = this.get(); const next = cur.includes(slug) ? cur.filter(s => s !== slug) : [...cur, slug];
      localStorage.setItem(FAV_KEY, JSON.stringify(next)); return next;
    },
  };
}
