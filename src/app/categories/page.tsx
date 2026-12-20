import type { Metadata } from "next";
import Link from "next/link";
import { getSiteContent } from "@/lib/content";
import { CATEGORY_ICON, Icon } from "@/components/icon";
import { PageHeader } from "@/components/page-header";
import { pageMetadata } from "@/lib/metadata";
export const revalidate = 3600;
export const metadata: Metadata = pageMetadata({
  title: "Tool Categories",
  description: "Browse DailyTools categories: Word Tools, Age Calculators, Name Generators, Random Wheels and Unit Converters.",
  path: "/categories",
});
export default async function CategoriesPage() {
  const content = await getSiteContent();
  return (
    <div>
      <PageHeader eyebrow="Browse" title="Categories" description="Collections of everyday tools — pick a category to explore." />
      <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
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
                  <h2 className="font-headline text-title-md text-on-surface transition-colors duration-state-change group-hover:text-primary">{c.name}</h2>
                  <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">{c.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
