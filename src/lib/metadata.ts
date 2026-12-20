import type { Metadata } from "next";

/**
 * Consistent, complete metadata for a public page: unique title and description, an absolute
 * canonical URL, and matching Open Graph and Twitter/X cards.
 */
export function pageMetadata({ title, description, path, noIndex = false }: {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}): Metadata {
  const socialTitle = `${title} | DailyTools`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title: socialTitle, description, url: path, type: "website", siteName: "DailyTools" },
    twitter: { card: "summary_large_image", title: socialTitle, description },
    ...(noIndex ? { robots: { index: false, follow: true } } : {}),
  };
}
