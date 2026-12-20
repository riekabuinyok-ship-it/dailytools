"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AuditReport, Severity } from "@/lib/seo-audit";

export interface EditableTool {
  slug: string; name: string; categorySlug: string;
  shortDescription: string; fullDescription: string;
  seoTitle: string; seoDescription: string; instructions: string;
  icon: string; isFeatured: boolean; isPopular: boolean; isActive: boolean; displayOrder: number;
  primaryKeyword: string; secondaryKeywords: string; relatedPhrases: string; searchIntent: string;
  explanation: string; whoItsFor: string; limitations: string; accuracy: string;
  exampleInput: string; exampleResult: string;
  faqs: { q: string; a: string }[];
  noIndex: boolean; canonicalOverride: string; sitemapInclude: boolean; isUnavailable: boolean; faqSchema: boolean;
}

const SEVERITY_STYLE: Record<Severity, string> = {
  error: "bg-error/10 text-error border-error/40",
  warning: "bg-tertiary-container text-on-tertiary-container border-outline-variant",
  info: "bg-surface-container text-on-surface-variant border-outline-variant",
};

const field = "w-full rounded-sm border border-outline-variant bg-surface-container-lowest px-3 py-2 font-body text-body-sm text-on-surface";
const label = "mb-1 block font-mono text-label-sm uppercase text-on-surface-variant";

export function AdminSeo({ report, tools, canEdit }: { report: AuditReport; tools: EditableTool[]; canEdit: boolean }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | Severity>("all");
  const [selected, setSelected] = useState<string>(tools[0]?.slug ?? "");
  const [draft, setDraft] = useState<EditableTool | null>(tools[0] ?? null);
  const [status, setStatus] = useState<string>("");
  const [saving, setSaving] = useState(false);

  const issues = filter === "all" ? report.issues : report.issues.filter(i => i.severity === filter);
  const pick = (slug: string) => {
    setSelected(slug);
    setDraft(tools.find(t => t.slug === slug) ?? null);
    setStatus("");
  };
  const set = <K extends keyof EditableTool>(key: K, value: EditableTool[K]) => setDraft(d => (d ? { ...d, [key]: value } : d));

  const save = async () => {
    if (!draft) return;
    setSaving(true); setStatus("");
    try {
      const res = await fetch("/api/admin/tools", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name, slug: draft.slug, categorySlug: draft.categorySlug,
          shortDescription: draft.shortDescription, fullDescription: draft.fullDescription,
          seoTitle: draft.seoTitle, seoDescription: draft.seoDescription, instructions: draft.instructions,
          icon: draft.icon, isFeatured: draft.isFeatured, isPopular: draft.isPopular, isActive: draft.isActive,
          displayOrder: draft.displayOrder,
          seoKeywords: { primaryKeyword: draft.primaryKeyword, secondaryKeywords: draft.secondaryKeywords.split(",").map(s => s.trim()).filter(Boolean), relatedPhrases: draft.relatedPhrases.split(",").map(s => s.trim()).filter(Boolean), searchIntent: draft.searchIntent },
          explanation: draft.explanation, whoItsFor: draft.whoItsFor, limitations: draft.limitations, accuracy: draft.accuracy,
          example: { input: draft.exampleInput, result: draft.exampleResult },
          faqs: draft.faqs.filter(f => f.q.trim() && f.a.trim()),
          noIndex: draft.noIndex, canonicalOverride: draft.canonicalOverride, sitemapInclude: draft.sitemapInclude,
          isUnavailable: draft.isUnavailable, faqSchema: draft.faqSchema,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Save failed.");
      setStatus("Saved. Public pages revalidate within a few seconds — re-run the audit to confirm.");
      router.refresh();
    } catch (e: any) {
      setStatus(e.message ?? "Save failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-gutter-md py-section-md lg:px-page-margin">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-label-sm uppercase text-primary">SEO</span>
          <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">SEO audit</h1>
          <p className="mt-gutter-xs font-body text-body-md text-on-surface-variant">
            Crawled {report.summary.pages} live pages at {report.baseUrl} on {new Date(report.generatedAt).toLocaleString()}. Every value below is read from the HTML visitors actually receive.
          </p>
        </div>
        <a href="/admin/seo" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface hover:border-primary hover:text-primary">Re-run audit</a>
      </div>

      <div className="mt-gutter-xl grid grid-cols-2 gap-gutter-md lg:grid-cols-4">
        {[
          { label: "Pages crawled", value: report.summary.pages },
          { label: "Errors", value: report.summary.errors },
          { label: "Warnings", value: report.summary.warnings },
          { label: "Broken links", value: report.summary.brokenLinks },
        ].map(c => (
          <div key={c.label} className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-md">
            <p className="font-mono text-label-sm uppercase text-on-surface-variant">{c.label}</p>
            <p className="mt-1 font-headline text-headline-md tabular-nums text-on-surface">{c.value}</p>
          </div>
        ))}
      </div>

      <section className="mt-section-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Issues</h2>
          <div className="flex flex-wrap gap-gutter-xs">
            {(["all", "error", "warning"] as const).map(f => (
              <button key={f} type="button" onClick={() => setFilter(f)} className={`rounded-sm border px-3 py-1.5 font-body text-label-lg ${filter === f ? "border-primary bg-primary text-on-primary" : "border-outline-variant bg-surface-container-lowest text-on-surface"}`}>
                {f === "all" ? `All (${report.issues.length})` : `${f[0].toUpperCase()}${f.slice(1)}s (${report.issues.filter(i => i.severity === f).length})`}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-gutter-md overflow-x-auto rounded border border-outline-variant bg-surface-container-lowest">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-outline-variant">
              <tr>{["Severity", "Check", "Issue", "URL"].map(h => <th key={h} className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {issues.map((i, idx) => (
                <tr key={`${i.check}-${i.url}-${idx}`}>
                  <td className="px-3 py-2"><span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-label-sm uppercase ${SEVERITY_STYLE[i.severity]}`}>{i.severity}</span></td>
                  <td className="px-3 py-2 font-mono text-label-sm text-on-surface-variant">{i.check}</td>
                  <td className="px-3 py-2 font-body text-body-sm text-on-surface">{i.message}</td>
                  <td className="px-3 py-2 font-mono text-label-sm text-on-surface-variant">{i.url}</td>
                </tr>
              ))}
              {!issues.length && <tr><td colSpan={4} className="px-3 py-6 text-center font-body text-body-sm text-on-surface-variant">No issues in this filter.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-section-md">
        <h2 className="font-headline text-headline-md text-on-surface">Pages</h2>
        <div className="mt-gutter-md overflow-x-auto rounded border border-outline-variant bg-surface-container-lowest">
          <table className="w-full border-collapse text-left">
            <thead className="border-b border-outline-variant">
              <tr>{["Path", "Status", "Title", "Description", "H1", "Words", "Canonical", "Sitemap"].map(h => <th key={h} className="px-3 py-2 font-mono text-label-sm uppercase text-on-surface-variant">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {report.pages.map(p => (
                <tr key={p.path}>
                  <td className="px-3 py-2 font-mono text-label-sm">{p.path}</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{p.status}</td>
                  <td className="px-3 py-2 font-body text-body-sm">{p.title ? `${p.title.length} chars` : "—"}</td>
                  <td className="px-3 py-2 font-body text-body-sm">{p.description ? `${p.description.length} chars` : "—"}</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{p.h1Count}</td>
                  <td className="px-3 py-2 font-mono tabular-nums">{p.wordCount}</td>
                  <td className="px-3 py-2 font-mono text-label-sm">{p.canonical ?? "—"}</td>
                  <td className="px-3 py-2 font-mono text-label-sm">{p.inSitemap ? "yes" : "no"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-section-md">
        <h2 className="font-headline text-headline-md text-on-surface">Edit SEO metadata &amp; content</h2>
        {!canEdit && <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Editing is unavailable because no database is configured. The audit above still works.</p>}
        {canEdit && draft && (
          <div className="mt-gutter-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
            <div className="mb-gutter-md">
              <label htmlFor="seo-tool" className={label}>Tool</label>
              <select id="seo-tool" className={field} value={selected} onChange={e => pick(e.target.value)}>
                {tools.map(t => <option key={t.slug} value={t.slug}>{t.name} ({t.slug})</option>)}
              </select>
            </div>
            <div className="grid gap-gutter-md sm:grid-cols-2">
              <div><label htmlFor="seo-title" className={label}>SEO title</label><input id="seo-title" className={field} value={draft.seoTitle} onChange={e => set("seoTitle", e.target.value)} /></div>
              <div><label htmlFor="seo-desc" className={label}>Meta description</label><input id="seo-desc" className={field} value={draft.seoDescription} onChange={e => set("seoDescription", e.target.value)} /></div>
              <div><label htmlFor="seo-canon" className={label}>Canonical override (blank = default)</label><input id="seo-canon" className={field} value={draft.canonicalOverride} onChange={e => set("canonicalOverride", e.target.value)} /></div>
              <div><label htmlFor="seo-primary" className={label}>Primary keyword</label><input id="seo-primary" className={field} value={draft.primaryKeyword} onChange={e => set("primaryKeyword", e.target.value)} /></div>
            </div>
            <div className="mt-gutter-md grid gap-gutter-md sm:grid-cols-2">
              <div><label htmlFor="seo-short" className={label}>Short description</label><textarea id="seo-short" rows={2} className={field} value={draft.shortDescription} onChange={e => set("shortDescription", e.target.value)} /></div>
              <div><label htmlFor="seo-full" className={label}>Introductory paragraph</label><textarea id="seo-full" rows={2} className={field} value={draft.fullDescription} onChange={e => set("fullDescription", e.target.value)} /></div>
              <div><label htmlFor="seo-how" className={label}>How it works</label><textarea id="seo-how" rows={3} className={field} value={draft.explanation} onChange={e => set("explanation", e.target.value)} /></div>
              <div><label htmlFor="seo-limits" className={label}>Limitations</label><textarea id="seo-limits" rows={3} className={field} value={draft.limitations} onChange={e => set("limitations", e.target.value)} /></div>
              <div><label htmlFor="seo-acc" className={label}>Accuracy</label><textarea id="seo-acc" rows={3} className={field} value={draft.accuracy} onChange={e => set("accuracy", e.target.value)} /></div>
              <div><label htmlFor="seo-instr" className={label}>Instructions (one per line)</label><textarea id="seo-instr" rows={4} className={field} value={draft.instructions} onChange={e => set("instructions", e.target.value)} /></div>
              <div><label htmlFor="seo-ex-in" className={label}>Example input</label><input id="seo-ex-in" className={field} value={draft.exampleInput} onChange={e => set("exampleInput", e.target.value)} /></div>
              <div><label htmlFor="seo-ex-out" className={label}>Example result</label><input id="seo-ex-out" className={field} value={draft.exampleResult} onChange={e => set("exampleResult", e.target.value)} /></div>
            </div>

            <div className="mt-gutter-lg">
              <p className={label}>FAQs</p>
              {draft.faqs.map((f, i) => (
                <div key={i} className="mb-gutter-sm grid gap-gutter-xs sm:grid-cols-[1fr_2fr_auto]">
                  <input aria-label={`Question ${i + 1}`} className={field} value={f.q} onChange={e => set("faqs", draft.faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} />
                  <input aria-label={`Answer ${i + 1}`} className={field} value={f.a} onChange={e => set("faqs", draft.faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} />
                  <button type="button" onClick={() => set("faqs", draft.faqs.filter((_, j) => j !== i))} className="rounded-sm border border-outline-variant px-3 py-2 font-body text-label-lg text-on-surface hover:border-error hover:text-error">Remove</button>
                </div>
              ))}
              <button type="button" onClick={() => set("faqs", [...draft.faqs, { q: "", a: "" }])} className="rounded-sm border border-outline-variant px-3 py-1.5 font-body text-label-lg text-on-surface hover:border-primary">Add FAQ</button>
            </div>

            <div className="mt-gutter-lg flex flex-wrap gap-gutter-lg">
              {([["noIndex", "Noindex"], ["sitemapInclude", "Include in sitemap"], ["faqSchema", "FAQ structured data"], ["isUnavailable", "Temporarily unavailable"]] as const).map(([key, text]) => (
                <label key={key} className="flex items-center gap-2 font-body text-body-sm text-on-surface">
                  <input type="checkbox" checked={draft[key]} onChange={e => set(key, e.target.checked as never)} /> {text}
                </label>
              ))}
            </div>

            <div className="mt-gutter-lg flex flex-wrap items-center gap-gutter-md">
              <button type="button" onClick={save} disabled={saving} className="rounded-sm bg-primary px-gutter-lg py-2.5 font-body text-label-lg text-on-primary hover:bg-primary-container disabled:opacity-50">
                {saving ? "Saving…" : "Save changes"}
              </button>
              {status && <p role="status" className="font-body text-body-sm text-on-surface-variant">{status}</p>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
