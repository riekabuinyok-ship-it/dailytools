import type { Metadata } from "next";
import { getSiteContent } from "@/lib/content";
import { ToolExplorer } from "@/components/home-explorer";
import { PageHeader } from "@/components/page-header";
import { pageMetadata } from "@/lib/metadata";
export const revalidate = 3600;
export const metadata: Metadata = pageMetadata({
  title: "All Tools — 36 Free Online Utilities",
  description: "Browse all 36 free DailyTools: word tools, age calculators, name generators, random wheels and unit converters. No sign-up, and your inputs stay in your browser.",
  path: "/tools",
});
export default async function ToolsPage({ searchParams }: { searchParams: { q?: string } }) {
  const content = await getSiteContent();
  return (
    <div>
      <PageHeader eyebrow="Directory" title="All tools" description={`${content.tools.length} free tools in one place. Search by name or keyword — “birthday” finds age tools, “kilograms” finds weight conversion.`} />
      <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin"><ToolExplorer tools={content.tools} categories={content.categories} initialQuery={searchParams.q ?? ""} /></div>
    </div>
  );
}
