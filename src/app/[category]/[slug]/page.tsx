import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TOOLS } from "@/data/tools";
import { getSiteContent } from "@/lib/content";
import { CATEGORY_ICON, Icon } from "@/components/icon";
import { TOOL_COMPONENTS } from "@/components/tools";
import { AdSlot, ToolCard, UsagePing } from "@/components/extras";
import { ToolAnalyticsProvider } from "@/components/tool-analytics";
import { ToolStatistics } from "@/components/tool-statistics";
import { toolJsonLd } from "@/lib/seo";

export const revalidate = 3600;
export function generateStaticParams() {
  return TOOLS.map(t => ({ category: t.category, slug: t.slug }));
}

export async function generateMetadata({ params }: { params: { category: string; slug: string } }): Promise<Metadata> {
  const content = await getSiteContent();
  const tool = content.tools.find(t => t.category === params.category && t.slug === params.slug);
  if (!tool) return { title: "Tool not found", robots: { index: false, follow: false } };
  const cat = content.categories.find(c => c.slug === tool.category);
  const title = tool.seoTitle ?? `${tool.name} — Free Online Tool`;
  const description = tool.seoDescription ?? tool.shortDescription;
  const url = `/${tool.category}/${tool.slug}`;
  const noIndex = Boolean(tool.noIndex || tool.unavailable);
  return {
    title, description,
    keywords: [tool.seo.primaryKeyword, ...tool.seo.secondaryKeywords, ...tool.seo.relatedPhrases, cat?.name ?? "", "DailyTools"].filter(Boolean),
    alternates: { canonical: tool.canonicalOverride || url },
    robots: noIndex ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title, description, url, type: "website", siteName: "DailyTools" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ToolPage({ params }: { params: { category: string; slug: string } }) {
  const content = await getSiteContent();
  const tool = content.tools.find(t => t.category === params.category && t.slug === params.slug);
  if (!tool) notFound();
  const cat = content.categories.find(c => c.slug === tool.category);
  if (!cat) notFound();
  const Component = TOOL_COMPONENTS[tool.slug];
  const related = content.tools.filter(t => t.category === tool.category && t.slug !== tool.slug).slice(0, 6);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";
  const jsonLd = toolJsonLd(tool, cat);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <UsagePing toolSlug={tool.slug} />

      {/* Page header & breadcrumb */}
      <section className="border-b border-outline-variant bg-surface-container-lowest">
        <div className="mx-auto max-w-7xl px-gutter-md py-gutter-lg lg:px-page-margin">
          <nav aria-label="Breadcrumb" className="mb-gutter-md flex flex-wrap items-center gap-gutter-xs">
            <Link href="/" className="font-body text-body-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary">Home</Link>
            <Icon name="chevron_right" className="text-[16px] text-outline" />
            <Link href={`/${cat.slug}`} className="font-body text-body-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary">{cat.name}</Link>
            <Icon name="chevron_right" className="text-[16px] text-outline" />
            <span className="font-body text-body-sm text-on-surface">{tool.name}</span>
          </nav>

          <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-end">
            <div className="flex items-center gap-gutter-md">
              <span className="mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded border border-outline-variant bg-secondary-container text-primary">
                <Icon name={CATEGORY_ICON[tool.category] ?? "handyman"} className="text-[24px]" />
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-mono text-label-sm uppercase text-primary">{cat.name}</span>
                <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">{tool.name}</h1>
                <p className="max-w-prose font-body text-body-md text-on-surface-variant">{tool.fullDescription}</p>
                <p className="max-w-prose font-body text-body-sm text-on-surface-variant">
                  Your tool inputs stay on your device. We collect anonymous usage statistics to improve DailyTools.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-gutter-sm">
              <span className="inline-flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-low px-3 py-1.5 font-mono text-label-sm text-on-surface-variant">
                <span className="h-2 w-2 rounded-full bg-success" aria-hidden /> RUNS LOCALLY
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Live per-tool usage statistics (real recorded activity only) */}
      <ToolStatistics slug={tool.slug} name={tool.name} />

      {/* Primary interactive workbench */}
      <section className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
        {tool.unavailable ? (
          <div className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-xl text-center">
            <h2 className="font-headline text-headline-md text-on-surface">This tool is temporarily unavailable</h2>
            <p className="mx-auto mt-gutter-sm max-w-prose font-body text-body-md text-on-surface-variant">We are updating the {tool.name}. Please check back soon — the rest of DailyTools is unaffected.</p>
          </div>
        ) : (
          <ToolAnalyticsProvider toolSlug={tool.slug} toolName={tool.name} categorySlug={cat.slug} categoryName={cat.name}>
            {Component ? <Component /> : <p className="font-body text-body-md text-on-surface-variant">This tool is not available right now.</p>}
          </ToolAnalyticsProvider>
        )}
        <AdSlot placement="Between content" slot={content.adsense.sidebar || process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || content.adsense.homepage} />

        {/* How this page handles data — accurate to what the backend actually records */}
        <section aria-labelledby="data-handling" className="mt-gutter-xl rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
          <h2 id="data-handling" className="font-headline text-title-lg text-on-surface">How this page handles your data</h2>
          <dl className="mt-gutter-md grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
            <div>
              <dt className="font-mono text-label-sm uppercase text-primary">Your inputs</dt>
              <dd className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Words, names, dates and lists you enter are processed in your browser and are never sent to our servers.</dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase text-primary">Usage counts</dt>
              <dd className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">A completed use adds one to anonymous totals such as the counters above. These contain no personal data and no identifiers.</dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase text-primary">Page views</dt>
              <dd className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">This page view is counted with a randomly generated, anonymous session identifier stored in your browser. It is not linked to anything you type.</dd>
            </div>
            <div>
              <dt className="font-mono text-label-sm uppercase text-primary">Cookies</dt>
              <dd className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Analytics and advertising cookies load only if you accept them. You can withdraw consent from “Cookie preferences” in the footer.</dd>
            </div>
          </dl>
        </section>
      </section>

      {/* Original explanatory content */}
      <section className="border-y border-outline-variant bg-surface-container-low">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-gutter-xl px-gutter-md py-section-md lg:grid-cols-12 lg:px-page-margin lg:py-section-lg">
          <div className="flex flex-col gap-gutter-lg lg:col-span-6">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-primary">About this tool</span>
              <h2 className="font-headline text-headline-md text-on-surface">How the {tool.name} works</h2>
            </div>
            <div className="flex flex-col gap-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
              <p className="font-body text-body-md text-on-surface-variant">{tool.seo.how}</p>
              <div>
                <h3 className="font-headline text-title-md text-on-surface">Who it is for</h3>
                <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">{tool.seo.who}</p>
              </div>
              <div>
                <h3 className="font-headline text-title-md text-on-surface">Limitations</h3>
                <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">{tool.seo.limits}</p>
              </div>
              {tool.accuracy && (
                <div>
                  <h3 className="font-headline text-title-md text-on-surface">Accuracy</h3>
                  <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">{tool.accuracy}</p>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-primary">Instructions</span>
              <h2 className="font-headline text-headline-md text-on-surface">How to use the {tool.name}</h2>
            </div>
            <ol className="divide-y divide-surface-container rounded border border-outline-variant bg-surface-container-lowest">
              {tool.instructions.map((s, i) => (
                <li key={s} className="flex items-start gap-gutter-md p-gutter-md">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary font-mono text-label-sm tabular-nums text-on-primary">{i + 1}</span>
                  <p className="font-body text-body-md text-on-surface">{s}</p>
                </li>
              ))}
            </ol>
            <div className="flex items-start gap-gutter-sm rounded border border-outline-variant bg-secondary-container p-gutter-md">
              <Icon name="lightbulb" className="mt-0.5 shrink-0 text-[20px] text-primary" />
              <div>
                <span className="block font-mono text-label-sm uppercase text-on-secondary-container">Worked example</span>
                <p className="mt-gutter-xs font-body text-body-sm text-on-secondary-container"><strong className="font-semibold">Input:</strong> {tool.example.input}</p>
                <p className="mt-gutter-xs font-body text-body-sm text-on-secondary-container"><strong className="font-semibold">Result:</strong> {tool.example.result}</p>
              </div>
            </div>
          </div>

          <div id="faq" className="flex flex-col gap-gutter-lg lg:col-span-6">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm uppercase text-primary">Answers</span>
              <h2 className="font-headline text-headline-md text-on-surface">Frequently asked questions</h2>
            </div>
            <div className="flex flex-col gap-gutter-sm">
              {tool.faqs.map((f, i) => (
                <details key={f.q} name="tool-faq" open={i === 0} className="group overflow-hidden rounded border border-outline-variant bg-surface-container-lowest">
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
        </div>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin lg:py-section-lg">
          <div className="mb-gutter-xl flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase text-primary">More in {cat.name}</span>
            <h2 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Related tools</h2>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">{related.map(t => <ToolCard key={t.slug} tool={t} />)}</div>
        </section>
      )}
    </>
  );
}
