import type { Metadata } from "next";
import Link from "next/link";
import { TOOLS } from "@/data/tools";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you were looking for does not exist on DailyTools.",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const popular = TOOLS.filter(t => t.popular).slice(0, 6);
  return (
    <div className="mx-auto max-w-3xl px-gutter-md py-section-lg lg:px-page-margin">
      <span className="font-mono text-label-sm uppercase text-primary">Error 404</span>
      <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Page not found</h1>
      <p className="mt-gutter-sm font-body text-body-md text-on-surface-variant">
        That URL does not match a page on DailyTools. It may have been mistyped, or the tool may have moved.
      </p>
      <div className="mt-gutter-lg flex flex-wrap gap-gutter-sm">
        <Link href="/" className="inline-flex items-center justify-center rounded-sm bg-primary px-gutter-lg py-3 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container">
          Back to homepage
        </Link>
        <Link href="/tools" className="inline-flex items-center justify-center rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-lg py-3 font-body text-label-lg text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">
          Browse all {TOOLS.length} tools
        </Link>
      </div>
      <h2 className="mt-section-md font-headline text-title-lg text-on-surface">Popular tools</h2>
      <ul className="mt-gutter-md grid grid-cols-1 gap-gutter-sm sm:grid-cols-2">
        {popular.map(t => (
          <li key={t.slug}>
            <Link href={`/${t.category}/${t.slug}`} className="block rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-3 font-body text-body-md text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary">
              {t.name}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
