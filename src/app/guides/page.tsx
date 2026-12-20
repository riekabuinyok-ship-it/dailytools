import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES } from "@/content/guides";
import { PageHeader } from "@/components/page-header";
import { Icon } from "@/components/icon";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 3600;
export const metadata: Metadata = pageMetadata({
  title: "Guides — How Everyday Tools Work",
  description: "Short, practical guides explaining how age calculations, word unscramblers and fair random draws work, and how to get accurate results from them.",
  path: "/guides",
});

export default function GuidesIndexPage() {
  return (
    <div>
      <PageHeader eyebrow="Learn" title="Guides" description="Short, practical explanations of how our tools work — and how to get accurate results from them." />
      <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
        <ul className="grid grid-cols-1 gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {GUIDES.map(g => (
            <li key={g.slug}>
              <Link href={`/guides/${g.slug}`} className="group flex h-full flex-col justify-between gap-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg transition-all duration-state-change hover:-translate-y-0.5 hover:border-primary">
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-mono text-label-sm uppercase text-primary">{g.readingMinutes} min read</span>
                  <h2 className="font-headline text-title-lg text-on-surface transition-colors duration-state-change group-hover:text-primary">{g.title}</h2>
                  <p className="font-body text-body-sm text-on-surface-variant">{g.description}</p>
                </div>
                <span className="inline-flex items-center gap-gutter-xs font-body text-label-lg text-primary">Read guide <Icon name="arrow_forward" className="text-[16px]" /></span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
