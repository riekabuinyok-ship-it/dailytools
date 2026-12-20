import Link from "next/link";
import type { Metadata } from "next";
import { getSiteContent } from "@/lib/content";
import { CATEGORY_ICON } from "@/components/icon";
import { Icon } from "@/components/icon";
import { AdSlot, ToolCard } from "@/components/extras";
import { HeroSearch } from "@/components/hero-search";
import { HeroWorkbench } from "@/components/hero-workbench";
import { SurpriseMe } from "@/components/surprise";
import { ToolExplorer } from "@/components/home-explorer";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContent();
  return {
    ...pageMetadata({ title: c.siteTitle, description: c.siteDescription, path: "/" }),
    // The homepage title already carries the brand, so skip the layout's " | DailyTools" suffix.
    title: { absolute: c.siteTitle },
  };
}

const FEATURES = [
  { icon: "sell", title: "Free to use", body: "Every tool is free, forever — no paywalls or locked features on the essentials." },
  { icon: "no_accounts", title: "No registration required", body: "Just open a tool and use it immediately. No accounts, emails, or passwords." },
  { icon: "bolt", title: "Fast calculations", body: "Tools run instantly inside your browser with zero waiting on remote servers." },
  { icon: "devices", title: "Mobile-friendly", body: "Fully responsive on phones, tablets, laptops, and desktop workstations." },
  { icon: "ads_click", title: "Easy to use", body: "Clean interfaces with clear labels, live examples, and one-click copy buttons." },
  { icon: "shield_lock", title: "Privacy-conscious", body: "What you type stays in your browser — names, dates and text are never sent to us. We do record anonymous usage counts, and optional analytics and advertising cookies load only with your consent." },
] as const;

export default async function HomePage() {
  const content = await getSiteContent();
  const popular = content.tools.filter(t => t.popular).slice(0, 6);
  const { sections } = content;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", name: "DailyTools", url: SITE_URL, potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/tools?q={query}`, "query-input": "required name=query" } },
      { "@type": "Organization", name: "DailyTools", url: SITE_URL, slogan: "Everyday tools. One simple destination." },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Asymmetric split hero with live tool spotlight */}
      <section className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-gutter-xl px-gutter-md py-section-md lg:grid-cols-12 lg:px-page-margin lg:py-section-lg">
          <div className="flex flex-col gap-gutter-lg lg:col-span-7">
            <div className="inline-flex items-center gap-gutter-sm self-start rounded-full border border-outline-variant bg-secondary-container px-3 py-1 text-on-secondary-container">
              <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
              <span className="font-mono text-label-sm uppercase">Free · No sign-up · Client-side</span>
            </div>

            <div className="flex flex-col gap-gutter-md">
              <h1 className="font-headline text-display-lg-mobile text-on-surface lg:text-display-lg">{content.headline}</h1>
              <p className="max-w-prose font-body text-body-lg text-on-surface-variant">Fast browser utilities to calculate your exact age, unscramble words, generate creative names, spin fair picker wheels, and convert units. Your inputs are processed on your device; we record anonymous usage counts so each tool page can show real activity.</p>
            </div>

            <HeroSearch tools={content.tools} />

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Link href="/tools" className="inline-flex items-center justify-center gap-gutter-sm rounded-sm bg-primary px-gutter-lg py-3 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container">
                Browse all tools <Icon name="arrow_forward" className="text-[18px]" />
              </Link>
              <SurpriseMe tools={content.tools} />
            </div>

            <div className="flex flex-wrap items-center gap-gutter-lg border-t border-surface-container pt-gutter-sm">
              <div className="flex items-center gap-gutter-xs"><Icon name="apps" className="text-[18px] text-primary" /><span className="font-mono text-label-sm tabular-nums text-on-surface">{content.tools.length} TOOLS</span></div>
              <div className="flex items-center gap-gutter-xs"><Icon name="category" className="text-[18px] text-primary" /><span className="font-mono text-label-sm tabular-nums text-on-surface">{content.categories.length} CATEGORIES</span></div>
              <div className="flex items-center gap-gutter-xs"><Icon name="bolt" className="text-[18px] text-primary" /><span className="font-mono text-label-sm text-on-surface">RUNS IN YOUR BROWSER</span></div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <HeroWorkbench toolCount={content.tools.length} />
          </div>
        </div>
      </section>

      {sections.popular && popular.length > 0 && (
        <section aria-labelledby="popular-h" className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin lg:py-section-lg">
          <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-primary">Most loved</span>
              <h2 id="popular-h" className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Popular tools</h2>
            </div>
            <Link href="/tools" className="inline-flex items-center gap-gutter-xs self-start font-body text-label-lg text-primary hover:underline sm:self-auto">
              See all {content.tools.length} <Icon name="arrow_forward" className="text-[18px]" />
            </Link>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">{popular.map(t => <ToolCard key={t.slug} tool={t} />)}</div>
        </section>
      )}

      {sections.categories && (
        <section aria-labelledby="cats-h" className="border-y border-outline-variant bg-surface-container-low">
          <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin lg:py-section-lg">
            <div className="mb-gutter-xl flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-primary">Browse</span>
              <h2 id="cats-h" className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Categories</h2>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-gutter-md sm:grid-cols-2 lg:grid-cols-5">
              {content.categories.map(c => {
                const count = content.tools.filter(t => t.category === c.slug).length;
                return (
                  <Link key={c.slug} href={`/${c.slug}`} className="group flex flex-col justify-between gap-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg transition-all duration-state-change hover:-translate-y-0.5 hover:border-primary">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-sm bg-secondary-container text-primary">
                        <Icon name={CATEGORY_ICON[c.slug] ?? "handyman"} className="text-[20px]" />
                      </span>
                      <span className="rounded-full bg-surface-container px-2 py-0.5 font-mono text-label-sm tabular-nums text-on-surface-variant">{count}</span>
                    </div>
                    <div>
                      <h3 className="font-headline text-title-md text-on-surface transition-colors duration-state-change group-hover:text-primary">{c.name}</h3>
                      <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">{c.short}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {sections.allTools && (
        <section aria-labelledby="all-h" className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin lg:py-section-lg">
          <div className="mb-gutter-lg flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase text-primary">Directory</span>
            <h2 id="all-h" className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">All tools</h2>
          </div>
          <ToolExplorer tools={content.tools} categories={content.categories} />
        </section>
      )}

      {sections.why && (
        <section aria-labelledby="why-h" className="border-y border-outline-variant bg-surface-container-low">
          <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin lg:py-section-lg">
            <div className="mb-gutter-xl flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-primary">Why DailyTools</span>
              <h2 id="why-h" className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Everything you need, nothing you don&apos;t</h2>
            </div>
            <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(f => (
                <article key={f.title} className="flex flex-col gap-gutter-sm rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
                  <header className="flex items-center justify-between gap-gutter-sm">
                    <h3 className="font-headline text-title-lg text-on-surface">{f.title}</h3>
                    <Icon name={f.icon} className="text-[22px] text-primary" />
                  </header>
                  <p className="font-body text-body-md text-on-surface-variant">{f.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {sections.faq && content.faqs.length > 0 && (
        <section aria-labelledby="faq-h" className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin lg:py-section-lg">
          <div className="grid grid-cols-1 gap-gutter-xl lg:grid-cols-12">
            <div className="flex flex-col gap-gutter-sm lg:col-span-4">
              <span className="font-mono text-label-sm uppercase text-primary">Answers</span>
              <h2 id="faq-h" className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Frequently asked questions</h2>
              <p className="font-body text-body-md text-on-surface-variant">Quick answers on pricing, browser privacy, accuracy, and device support.</p>
            </div>
            <div className="flex flex-col gap-gutter-sm lg:col-span-8">
              {content.faqs.map((f, i) => (
                <details key={f.q} name="faq-group" open={i === 0} className="group overflow-hidden rounded border border-outline-variant bg-surface-container-lowest">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md transition-colors duration-state-change select-none hover:bg-surface-container-low">
                    <span className="font-headline text-title-md text-on-surface">{f.q}</span>
                    <Icon name="add" className="text-[20px] text-on-surface-variant transition-transform duration-state-change group-open:rotate-45" />
                  </summary>
                  <div className="border-t border-surface-container px-gutter-lg pb-gutter-md pt-gutter-xs">
                    <p className="font-body text-body-md text-on-surface-variant">{f.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-gutter-md pb-section-lg lg:px-page-margin">
        <div className="flex flex-col justify-between gap-gutter-lg rounded-lg bg-primary p-gutter-xl text-on-primary lg:flex-row lg:items-center lg:p-section-md">
          <div className="flex max-w-xl flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase opacity-90">Get started</span>
            <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg">Ready to get things done?</h2>
            <p className="font-body text-body-md opacity-90">Pick a tool and start — no sign-up, no waiting, no cost. Everything runs right in your browser.</p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-gutter-md">
            <Link href="/tools" className="inline-flex items-center justify-center gap-gutter-sm rounded-sm bg-surface-container-lowest px-gutter-lg py-3 font-body text-label-lg text-primary transition-colors duration-state-change hover:bg-secondary-container">
              Browse all tools <Icon name="arrow_upward" className="text-[18px]" />
            </Link>
            <SurpriseMe tools={content.tools} variant="secondary" label="Surprise me" />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-gutter-md lg:px-page-margin">
        <AdSlot placement="Homepage" slot={content.adsense.homepage || process.env.NEXT_PUBLIC_ADSENSE_SLOT_CONTENT} />
      </div>
    </>
  );
}
