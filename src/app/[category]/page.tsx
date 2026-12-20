import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSiteContent } from "@/lib/content";
import { CATEGORIES } from "@/data/tools";
import { Icon } from "@/components/icon";
import { ToolCard } from "@/components/extras";

export const revalidate = 3600;
export function generateStaticParams() { return CATEGORIES.map(c => ({ category: c.slug })); }
export async function generateMetadata({ params }: { params: { category: string } }): Promise<Metadata> {
  const content = await getSiteContent();
  const cat = content.categories.find(c => c.slug === params.category);
  if (!cat) return { title: "Category not found", robots: { index: false, follow: false } };
  return { title: `${cat.name} — Free Online Tools`, description: cat.description, alternates: { canonical: `/${cat.slug}` },
    openGraph: { title: `${cat.name} | DailyTools`, description: cat.description, url: `/${cat.slug}` } };
}
export default async function CategoryPage({ params }: { params: { category: string } }) {
  const content = await getSiteContent();
  const cat = content.categories.find(c => c.slug === params.category);
  if (!cat) notFound();
  const tools = content.tools.filter(t => t.category === cat.slug);
  const others = content.categories.filter(c => c.slug !== cat.slug);
  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
      <nav aria-label="Breadcrumb" className="mb-gutter-md flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant">
        <Link href="/" className="hover:text-primary">Home</Link><Icon name="chevron_right" className="text-[16px]" /><span aria-current="page" className="text-on-surface">{cat.name}</span>
      </nav>
      <span className="font-mono text-label-sm uppercase text-primary">Category</span>
      <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">{cat.name}</h1>
      <p className="mt-gutter-sm max-w-2xl font-body text-body-md text-on-surface-variant">{cat.description}</p>
      <p className="mt-gutter-sm font-mono text-label-sm uppercase text-on-surface-variant">{tools.length} tools · all free · no sign-up</p>

      <div className="mt-gutter-xl grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">{tools.map(t => <ToolCard key={t.slug} tool={t} />)}</div>
      {tools.length === 0 && <p className="mt-gutter-xl font-body text-body-md text-on-surface-variant">No tools in this category yet.</p>}

      <section aria-labelledby="other-h" className="mt-section-md">
        <h2 id="other-h" className="font-headline text-headline-md text-on-surface">Explore other categories</h2>
        <ul className="mt-gutter-md flex flex-wrap gap-gutter-sm">
          {others.map(c => (
            <li key={c.slug}>
              <Link href={`/${c.slug}`} className="inline-flex items-center gap-gutter-xs rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">{c.name}</Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
