import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIDES, guideBySlug } from "@/content/guides";
import { TOOLS } from "@/data/tools";
import { Icon } from "@/components/icon";
import { ToolCard } from "@/components/extras";

export const revalidate = 3600;
export function generateStaticParams() { return GUIDES.map(g => ({ slug: g.slug })); }

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const g = guideBySlug(params.slug);
  if (!g) return { title: "Guide not found", robots: { index: false, follow: false } };
  const seoTitle = g.seoTitle ?? g.title;
  return {
    title: seoTitle, description: g.description,
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { title: `${seoTitle} | DailyTools`, description: g.description, url: `/guides/${g.slug}`, type: "article", siteName: "DailyTools" },
    twitter: { card: "summary_large_image", title: `${seoTitle} | DailyTools`, description: g.description },
  };
}

export default function GuidePage({ params }: { params: { slug: string } }) {
  const g = guideBySlug(params.slug);
  if (!g) notFound();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";
  const relatedTools = g.relatedTools.map(r => TOOLS.find(t => t.category === r.category && t.slug === r.slug)).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: g.title, description: g.description, dateModified: g.updated, author: { "@type": "Organization", name: "DailyTools" }, mainEntityOfPage: `${siteUrl}/guides/${g.slug}` },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${siteUrl}/guides` },
        { "@type": "ListItem", position: 3, name: g.title, item: `${siteUrl}/guides/${g.slug}` },
      ]},
    ],
  };
  return (
    <div className="mx-auto max-w-3xl px-gutter-md py-section-md lg:px-page-margin">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex flex-wrap items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant">
        <Link href="/" className="hover:text-primary">Home</Link><Icon name="chevron_right" className="text-[16px] text-outline" />
        <Link href="/guides" className="hover:text-primary">Guides</Link><Icon name="chevron_right" className="text-[16px] text-outline" />
        <span className="text-on-surface">{g.title}</span>
      </nav>
      <span className="font-mono text-label-sm uppercase text-primary">{g.readingMinutes} min read · Updated {g.updated}</span>
      <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">{g.title}</h1>
      <p className="mt-gutter-sm font-body text-body-lg text-on-surface-variant">{g.description}</p>

      <article className="mt-section-md flex flex-col gap-gutter-xl">
        {g.sections.map(s => (
          <section key={s.heading}>
            <h2 className="font-headline text-headline-md text-on-surface">{s.heading}</h2>
            {s.body.map((p, i) => <p key={i} className="mt-gutter-sm font-body text-body-md leading-relaxed text-on-surface-variant">{p}</p>)}
          </section>
        ))}
      </article>

      {relatedTools.length > 0 && (
        <section className="mt-section-md">
          <h2 className="font-headline text-headline-md text-on-surface">Try it yourself</h2>
          <ul className="mt-gutter-md grid grid-cols-1 gap-gutter-lg sm:grid-cols-2">
            {relatedTools.map(t => t && <li key={t.slug}><ToolCard tool={t} /></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
