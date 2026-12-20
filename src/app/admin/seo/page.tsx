import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { TOOLS } from "@/data/tools";
import { runSeoAudit } from "@/lib/seo-audit";
import { AdminSeo, type EditableTool } from "@/components/admin-seo";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage({ searchParams }: { searchParams: { base?: string } }) {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");

  const h = headers();
  const proto = h.get("x-forwarded-proto") ?? "http";
  const host = h.get("host") ?? "localhost:3000";
  // Audit this running instance by default; an explicit ?base= can target another deployment.
  const baseUrl = searchParams.base ?? (process.env.NODE_ENV === "production" ? (process.env.NEXT_PUBLIC_SITE_URL ?? `${proto}://${host}`) : `${proto}://${host}`);

  const report = await runSeoAudit(baseUrl);

  const prisma = getPrisma();
  const rows = prisma ? await prisma.tool.findMany({ include: { category: { select: { slug: true } } } }).catch(() => []) : [];
  const bySlug = new Map(rows.map(r => [r.slug, r]));

  const tools: EditableTool[] = TOOLS.map(def => {
    const row = bySlug.get(def.slug);
    const parseJson = <T,>(raw: string | undefined, fallback: T): T => {
      if (!raw) return fallback;
      try { return JSON.parse(raw) as T; } catch { return fallback; }
    };
    const example = parseJson<{ input?: string; result?: string }>(row?.example, {});
    const faqs = parseJson<{ q: string; a: string }[]>(row?.faqs, []);
    const seoKeywords = parseJson<{ primaryKeyword?: string; secondaryKeywords?: string[]; relatedPhrases?: string[]; searchIntent?: string }>(row?.seoKeywords, {});
    return {
      slug: def.slug, name: row?.name || def.name, categorySlug: def.category,
      shortDescription: row?.shortDescription || def.shortDescription,
      fullDescription: row?.fullDescription || def.fullDescription,
      seoTitle: row?.seoTitle || `${def.name} — Free Online Tool`,
      seoDescription: row?.seoDescription || def.shortDescription,
      instructions: row?.instructions || def.instructions.join("\n"),
      icon: row?.icon || "",
      isFeatured: row?.isFeatured ?? !!def.featured,
      isPopular: row?.isPopular ?? !!def.popular,
      isActive: row?.isActive ?? true,
      displayOrder: row?.displayOrder ?? def.order,
      primaryKeyword: seoKeywords.primaryKeyword ?? def.seo.primaryKeyword,
      secondaryKeywords: (seoKeywords.secondaryKeywords ?? def.seo.secondaryKeywords).join(", "),
      relatedPhrases: (seoKeywords.relatedPhrases ?? def.seo.relatedPhrases).join(", "),
      searchIntent: seoKeywords.searchIntent ?? def.seo.searchIntent,
      explanation: row?.explanation || def.seo.how,
      whoItsFor: row?.whoItsFor || def.seo.who,
      limitations: row?.limitations || def.seo.limits,
      accuracy: row?.accuracy || def.accuracy,
      exampleInput: example.input ?? def.example.input,
      exampleResult: example.result ?? def.example.result,
      faqs: faqs.length ? faqs : def.faqs,
      noIndex: row?.noIndex ?? false,
      canonicalOverride: row?.canonicalOverride || "",
      sitemapInclude: row?.sitemapInclude ?? true,
      isUnavailable: row?.isUnavailable ?? false,
      faqSchema: row?.faqSchema ?? true,
    };
  });

  return (
    <>
      <div className="mx-auto max-w-7xl px-gutter-md pt-section-md lg:px-page-margin">
        <Link href="/admin" className="font-body text-label-lg text-primary hover:underline">← Back to dashboard</Link>
      </div>
      <AdminSeo report={report} tools={tools} canEdit={Boolean(prisma)} />
    </>
  );
}
