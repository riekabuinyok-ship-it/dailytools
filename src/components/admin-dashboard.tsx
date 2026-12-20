"use client";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Card, Checkbox, Input, Label, Select, Stat, Textarea } from "@/components/ui";
import { CATEGORIES as REG_CATS, TOOLS as REG_TOOLS } from "@/data/tools";

export interface DbTool { id: string; name: string; slug: string; shortDescription: string; fullDescription: string; seoTitle: string; seoDescription: string; instructions: string; icon: string; isFeatured: boolean; isPopular: boolean; isActive: boolean; displayOrder: number; category: { name: string; slug: string }; seoKeywords?: { primaryKeyword?: string; secondaryKeywords?: string[]; relatedPhrases?: string[]; searchIntent?: string } | null; explanation?: string; whoItsFor?: string; limitations?: string; noIndex?: boolean; canonicalOverride?: string; sitemapInclude?: boolean; isUnavailable?: boolean; faqSchema?: boolean }
export interface DbCategory { id: string; name: string; slug: string; description: string; icon: string; displayOrder: number; isActive: boolean }
export interface DashData {
  dbAvailable: boolean; email: string;
  counts: { tools: number; active: number; inactive: number; categories: number };
  tools: DbTool[]; categories: DbCategory[]; settings: Record<string, string>;
  faqs: { id: string; question: string; answer: string; isActive: boolean }[];
  activity: { id: string; action: string; description: string; createdAt: string }[];
  popularUsage: { slug: string; count: number }[];
}
const TABS = ["Overview", "Tools", "Categories", "Homepage & SEO", "Advertising", "FAQs", "Activity"] as const;
async function api(path: string, init?: RequestInit) {
  const r = await fetch(path, { headers: { "Content-Type": "application/json" }, ...init });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error ?? "Request failed");
  return d;
}
function useMsg() { const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); return { msg, err, ok: (m: string) => { setMsg(m); setErr(""); }, bad: (m: string) => { setErr(m); setMsg(""); } }; }
function Banner({ msg, err }: { msg: string; err: string }) {
  return <>{msg && <p role="status" className="mt-3 rounded bg-secondary-container px-4 py-3 text-sm text-on-surface">{msg}</p>}
  {err && <p role="alert" className="mt-3 rounded bg-tertiary-container px-4 py-3 text-sm text-on-surface">{err}</p>}</>;
}
const field = "grid gap-1";

export function AdminDashboard({ data }: { data: DashData }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("Overview");
  const router = useRouter();
  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); router.push("/admin/login"); router.refresh(); };
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-3xl font-extrabold">Admin Dashboard</h1><p className="text-sm text-on-surface-variant">Signed in as {data.email}{data.dbAvailable ? "" : " · DATABASE_URL not configured — public tools still work; persistence actions will explain how to enable them."}</p></div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/analytics" className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary">Analytics</Link>
          <Link href="/admin/seo" className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary">SEO audit</Link>
          <Link href="/admin/statistics" className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary">Usage statistics</Link>
          <Link href="/admin/settings" className="rounded-full border border-outline-variant bg-surface px-4 py-2 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary">Settings</Link>
          <Button variant="secondary" onClick={logout}><Icon name="logout" className="text-[16px]" /> Sign out</Button>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-1.5" role="tablist" aria-label="Admin sections">
        {TABS.map(t => <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={`rounded-full px-4 py-2 text-sm font-semibold ${tab === t ? "bg-primary text-on-primary" : "bg-surface text-on-surface-variant hover:text-on-surface"}`}>{t}</button>)}
      </div>
      <div className="mt-6">
        {tab === "Overview" && <Overview data={data} go={setTab} />}
        {tab === "Tools" && <ToolsManager data={data} />}
        {tab === "Categories" && <CategoriesManager data={data} />}
        {tab === "Homepage & SEO" && <SettingsManager data={data} keys={[
          ["homepage.headline", "Homepage headline"], ["homepage.showPopular", "Show Popular Tools (true/false)"],
          ["homepage.showCategories", "Show Browse Categories (true/false)"], ["homepage.showAllTools", "Show All Tools (true/false)"],
          ["homepage.showWhy", "Show Why DailyTools (true/false)"], ["homepage.showFaq", "Show FAQ (true/false)"],
          ["site.title", "Website title"], ["site.description", "Website description"],
          ["seo.robots", "Robots (informational — index/noindex is enforced in code)"], ["seo.canonical", "Canonical base URL (informational)"],
          ["site.contactEmail", "Contact email (shown in footer)"], ["site.maintenance", "Maintenance mode (true/false)"],
        ]} title="Homepage, SEO & site settings" note="Changes are published immediately to the public site (cached pages are revalidated)." />}
        {tab === "Advertising" && <SettingsManager data={data} keys={[
          ["adsense.publisher", "AdSense publisher ID (pub-…)"], ["adsense.slots.header", "Header slot ID"], ["adsense.slots.homepage", "Homepage slot ID"],
          ["adsense.slots.sidebar", "Sidebar / between-content slot ID"], ["adsense.slots.footer", "Footer slot ID"],
        ]} title="Advertising (Google AdSense)" note="Placements render only when a publisher ID and slot IDs are configured via NEXT_PUBLIC_ADSENSE_* environment variables on the public site. No fake ads are shown." />}
        {tab === "FAQs" && <FaqManager data={data} />}
        {tab === "Activity" && <ActivityLog data={data} />}
      </div>
    </div>
  );
}
function Overview({ data, go }: { data: DashData; go: (t: (typeof TABS)[number]) => void }) {
  return <div>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Registered tools" value={data.counts.tools} /><Stat label="Active tools" value={data.counts.active} />
      <Stat label="Inactive tools" value={data.counts.inactive} /><Stat label="Categories" value={data.counts.categories} />
    </div>
    <Card className="mt-4">
      <h2 className="font-bold">Most popular tools (from usage counts)</h2>
      {data.popularUsage.length ? <ul className="mt-2 space-y-1 text-sm">{data.popularUsage.map((u, i) => <li key={u.slug} className="flex justify-between border-b border-outline-variant py-1"><span>{i + 1}. {REG_TOOLS.find(t => t.slug === u.slug)?.name ?? u.slug}</span><strong>{u.count}</strong></li>)}</ul>
        : <p className="mt-1 text-sm text-on-surface-variant">No usage data yet. Tool views are counted anonymously (hashed session ID, no inputs) when a database is configured.</p>}
      <div className="mt-4 flex flex-wrap gap-2"><Button onClick={() => go("Tools")}>Manage tools</Button><Button variant="secondary" onClick={() => go("Categories")}>Manage categories</Button><Button variant="secondary" onClick={() => go("Homepage & SEO")}>Site & SEO settings</Button></div>
    </Card>
  </div>;
}
function TextField({ id, label, value, set, type = "text", textarea = false }: { id: string; label: string; value: string; set: (v: string) => void; type?: string; textarea?: boolean }) {
  return <div className={field}><Label htmlFor={id}>{label}</Label>{textarea ? <Textarea id={id} rows={3} value={value} onChange={(e: any) => set(e.target.value)} /> : <Input id={id} type={type} value={value} onChange={(e: any) => set(e.target.value)} />}</div>;
}
function ToolsManager({ data }: { data: DashData }) {
  const router = useRouter(); const m = useMsg();
  const [form, setForm] = useState<any>({ name: "", slug: "", categorySlug: "word-tools", shortDescription: "", fullDescription: "", seoTitle: "", seoDescription: "", instructions: "", icon: "", isFeatured: false, isPopular: false, isActive: true, displayOrder: 0, primaryKeyword: "", secondaryKeywords: "", relatedPhrases: "", searchIntent: "transactional", explanation: "", whoItsFor: "", limitations: "", noIndex: false, canonicalOverride: "", sitemapInclude: true, isUnavailable: false, faqSchema: false });
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const editFromRegistry = (slug: string) => {
    const t = REG_TOOLS.find(x => x.slug === slug); if (!t) return;
    const db = data.tools.find(x => x.slug === slug);
    const base = {
      primaryKeyword: t.seo.primaryKeyword, secondaryKeywords: t.seo.secondaryKeywords.join(", "), relatedPhrases: t.seo.relatedPhrases.join(", "),
      searchIntent: t.seo.searchIntent, explanation: t.seo.how, whoItsFor: t.seo.who, limitations: t.seo.limits,
      noIndex: false, canonicalOverride: "", sitemapInclude: true, isUnavailable: false, faqSchema: false,
    };
    const row: any = db as any;
    setForm(db ? {
      name: db.name, slug: db.slug, categorySlug: db.category.slug, shortDescription: db.shortDescription, fullDescription: db.fullDescription,
      seoTitle: db.seoTitle, seoDescription: db.seoDescription, instructions: db.instructions, icon: db.icon,
      isFeatured: db.isFeatured, isPopular: db.isPopular, isActive: db.isActive, displayOrder: db.displayOrder,
      ...base,
      ...(row?.seoKeywords ? { primaryKeyword: row.seoKeywords.primaryKeyword ?? base.primaryKeyword, secondaryKeywords: (row.seoKeywords.secondaryKeywords ?? []).join(", "), relatedPhrases: (row.seoKeywords.relatedPhrases ?? []).join(", "), searchIntent: row.seoKeywords.searchIntent ?? base.searchIntent } : {}),
      ...(row?.explanation ? { explanation: row.explanation } : {}),
      ...(row?.whoItsFor ? { whoItsFor: row.whoItsFor } : {}),
      ...(row?.limitations ? { limitations: row.limitations } : {}),
      ...(row ? { noIndex: !!row.noIndex, canonicalOverride: row.canonicalOverride ?? "", sitemapInclude: row.sitemapInclude !== false, isUnavailable: !!row.isUnavailable, faqSchema: !!row.faqSchema } : {}),
    } : {
      name: t.name, slug: t.slug, categorySlug: t.category, shortDescription: t.shortDescription, fullDescription: t.fullDescription,
      seoTitle: `${t.name} — Free Online Tool`, seoDescription: t.shortDescription, instructions: t.instructions.join("\n"), icon: "",
      isFeatured: !!t.featured, isPopular: !!t.popular, isActive: true, displayOrder: t.order, ...base,
    });
  };
  const save = async () => {
    const payload = {
      ...form,
      seoKeywords: {
        primaryKeyword: form.primaryKeyword,
        secondaryKeywords: String(form.secondaryKeywords).split(",").map((s: string) => s.trim()).filter(Boolean),
        relatedPhrases: String(form.relatedPhrases).split(",").map((s: string) => s.trim()).filter(Boolean),
        searchIntent: form.searchIntent,
      },
    };
    try { await api("/api/admin/tools", { method: "POST", body: JSON.stringify(payload) }); m.ok("Tool saved."); router.refresh(); } catch (e: any) { m.bad(e.message); }
  };
  const del = async (id: string) => { if (!confirm("Delete this tool record from the database?")) return; try { await api(`/api/admin/tools?id=${id}`, { method: "DELETE" }); m.ok("Tool deleted."); router.refresh(); } catch (e: any) { m.bad(e.message); } };
  return <div>
    <Card>
      <h2 className="font-bold">Tool editor (create / update by slug)</h2>
      <p className="mt-1 text-sm text-on-surface-variant">Edits apply to the built-in tool with the same slug and are published to the public site immediately. Tools created here with a brand-new slug have no implementation and are not shown publicly — add a tool component in <code>src/components/tools</code> and register it in <code>src/data/tools.ts</code> first.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <TextField id="t-name" label="Name" value={form.name} set={v => set("name", v)} />
        <TextField id="t-slug" label="Slug (URL)" value={form.slug} set={v => set("slug", v)} />
        <div className={field}><Label htmlFor="t-cat">Category</Label><Select id="t-cat" value={form.categorySlug} onChange={(e: any) => set("categorySlug", e.target.value)}>{[...REG_CATS, ...data.categories.filter(c => !REG_CATS.some(r => r.slug === c.slug))].map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}</Select></div>
        <TextField id="t-icon" label="Icon name (optional)" value={form.icon} set={v => set("icon", v)} />
        <TextField id="t-short" label="Short description" value={form.shortDescription} set={v => set("shortDescription", v)} textarea />
        <TextField id="t-full" label="Full description" value={form.fullDescription} set={v => set("fullDescription", v)} textarea />
        <TextField id="t-seo-t" label="SEO title" value={form.seoTitle} set={v => set("seoTitle", v)} />
        <TextField id="t-seo-d" label="SEO description" value={form.seoDescription} set={v => set("seoDescription", v)} textarea />
        <TextField id="t-order" label="Display order" type="number" value={String(form.displayOrder)} set={v => set("displayOrder", +v || 0)} />
        <TextField id="t-instr" label="Instructions (one per line)" value={form.instructions} set={v => set("instructions", v)} textarea />
      </div>
      <h3 className="mt-5 font-bold">Keyword targeting</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <TextField id="t-kw-primary" label="Primary keyword" value={form.primaryKeyword} set={v => set("primaryKeyword", v)} />
        <div className={field}><Label htmlFor="t-intent">Search intent</Label><Select id="t-intent" value={form.searchIntent} onChange={(e: any) => set("searchIntent", e.target.value)}><option value="transactional">Transactional</option><option value="informational">Informational</option><option value="commercial">Commercial</option><option value="navigational">Navigational</option></Select></div>
        <TextField id="t-kw-secondary" label="Secondary keywords (comma separated)" value={form.secondaryKeywords} set={v => set("secondaryKeywords", v)} />
        <TextField id="t-kw-related" label="Related search phrases (comma separated)" value={form.relatedPhrases} set={v => set("relatedPhrases", v)} />
      </div>
      <h3 className="mt-5 font-bold">Original explanatory content</h3>
      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        <TextField id="t-explanation" label="How results are calculated" value={form.explanation} set={v => set("explanation", v)} textarea />
        <TextField id="t-who" label="Who benefits" value={form.whoItsFor} set={v => set("whoItsFor", v)} textarea />
        <TextField id="t-limits" label="Limitations" value={form.limitations} set={v => set("limitations", v)} textarea />
        <TextField id="t-canonical" label="Canonical URL override (optional)" value={form.canonicalOverride} set={v => set("canonicalOverride", v)} />
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><Checkbox checked={form.noIndex} onChange={(e: any) => set("noIndex", e.target.checked)} /> Noindex this page</label>
        <label className="flex items-center gap-2"><Checkbox checked={form.sitemapInclude} onChange={(e: any) => set("sitemapInclude", e.target.checked)} /> Include in sitemap</label>
        <label className="flex items-center gap-2"><Checkbox checked={form.isUnavailable} onChange={(e: any) => set("isUnavailable", e.target.checked)} /> Temporarily unavailable (hides the tool, sets noindex)</label>
        <label className="flex items-center gap-2"><Checkbox checked={form.faqSchema} onChange={(e: any) => set("faqSchema", e.target.checked)} /> Emit FAQPage structured data</label>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2"><Checkbox checked={form.isActive} onChange={(e: any) => set("isActive", e.target.checked)} /> Active</label>
        <label className="flex items-center gap-2"><Checkbox checked={form.isPopular} onChange={(e: any) => set("isPopular", e.target.checked)} /> Popular</label>
        <label className="flex items-center gap-2"><Checkbox checked={form.isFeatured} onChange={(e: any) => set("isFeatured", e.target.checked)} /> Featured</label>
      </div>
      <div className="mt-4"><Button onClick={save}>Save tool</Button></div><Banner msg={m.msg} err={m.err} />
    </Card>
    <Card className="mt-4">
      <h2 className="font-bold">All tools ({REG_TOOLS.length} built-in{data.dbAvailable ? ` · ${data.tools.length} in database` : ""})</h2>
      <ul className="mt-2 divide-y divide-line">
        {REG_TOOLS.map(t => { const db = data.tools.find(x => x.slug === t.slug); return (
          <li key={t.slug} className="flex flex-wrap items-center gap-2 py-2 text-sm">
            <span className="min-w-44 font-semibold">{t.name}</span><span className="text-on-surface-variant">/{t.category}/{t.slug}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${db ? (db.isActive ? "bg-secondary-container text-on-surface" : "bg-surface-container-low text-on-surface-variant") : "bg-secondary-container text-on-surface"}`}>{db ? (db.isActive ? "Active in DB" : "Inactive in DB") : "Built-in"}</span>
            <span className="ml-auto flex gap-1.5"><Button variant="secondary" onClick={() => editFromRegistry(t.slug)}>Edit</Button>{db && <Button variant="ghost" onClick={() => del(db.id)}>Delete DB record</Button>}</span>
          </li>); })}
      </ul>
    </Card>
  </div>;
}
function CategoriesManager({ data }: { data: DashData }) {
  const router = useRouter(); const m = useMsg();
  const [form, setForm] = useState<any>({ name: "", slug: "", description: "", icon: "", displayOrder: 0, isActive: true });
  const set = (k: string, v: any) => setForm((f: any) => ({ ...f, [k]: v }));
  const save = async () => { try { await api("/api/admin/categories", { method: "POST", body: JSON.stringify(form) }); m.ok("Category saved."); router.refresh(); } catch (e: any) { m.bad(e.message); } };
  const del = async (id: string) => { if (!confirm("Delete this category? It must have no tools.")) return; try { await api(`/api/admin/categories?id=${id}`, { method: "DELETE" }); m.ok("Category deleted."); router.refresh(); } catch (e: any) { m.bad(e.message); } };
  return <div>
    <Card><h2 className="font-bold">Category editor</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <TextField id="c-name" label="Name" value={form.name} set={v => set("name", v)} />
        <TextField id="c-slug" label="Slug" value={form.slug} set={v => set("slug", v)} />
        <TextField id="c-desc" label="Description" value={form.description} set={v => set("description", v)} textarea />
        <TextField id="c-icon" label="Icon name" value={form.icon} set={v => set("icon", v)} />
        <TextField id="c-order" label="Display order" type="number" value={String(form.displayOrder)} set={v => set("displayOrder", +v || 0)} />
        <label className="flex items-end gap-2 pb-2 text-sm"><Checkbox checked={form.isActive} onChange={(e: any) => set("isActive", e.target.checked)} /> Active</label>
      </div>
      <div className="mt-4"><Button onClick={save}>Save category</Button></div><Banner msg={m.msg} err={m.err} />
    </Card>
    <Card className="mt-4"><h2 className="font-bold">Categories</h2>
      <ul className="mt-2 divide-y divide-line">{data.categories.length ? data.categories.map(c => (
        <li key={c.id} className="flex flex-wrap items-center gap-2 py-2 text-sm"><strong>{c.name}</strong><span className="text-on-surface-variant">/{c.slug} · order {c.displayOrder} · {c.isActive ? "active" : "inactive"}</span>
        <span className="ml-auto flex gap-1.5"><Button variant="secondary" onClick={() => setForm({ name: c.name, slug: c.slug, description: c.description, icon: c.icon, displayOrder: c.displayOrder, isActive: c.isActive })}>Edit</Button><Button variant="ghost" onClick={() => del(c.id)}>Delete</Button></span></li>
      )) : REG_CATS.map(c => <li key={c.slug} className="py-2 text-sm"><strong>{c.name}</strong> <span className="text-on-surface-variant">/{c.slug} (built-in)</span></li>)}</ul>
    </Card>
  </div>;
}
function SettingsManager({ data, keys, title, note }: { data: DashData; keys: [string, string][]; title: string; note?: string }) {
  const router = useRouter(); const m = useMsg();
  const [vals, setVals] = useState<Record<string, string>>(() => Object.fromEntries(keys.map(([k]) => [k, data.settings[k] ?? ""])));
  const save = async (key: string) => { try { await api("/api/admin/settings", { method: "POST", body: JSON.stringify({ key, value: vals[key] ?? "" }) }); m.ok(`Saved ${key}`); router.refresh(); } catch (e: any) { m.bad(e.message); } };
  return <Card><h2 className="font-bold">{title}</h2>{note && <p className="mt-1 text-sm text-on-surface-variant">{note}</p>}
    <div className="mt-3 grid gap-3">{keys.map(([key, label]) => (
      <div key={key} className="flex flex-wrap items-end gap-2"><div className="min-w-64 flex-1"><TextField id={`s-${key}`} label={label} value={vals[key] ?? ""} set={v => setVals(s => ({ ...s, [key]: v }))} /></div><Button variant="secondary" onClick={() => save(key)}>Save</Button></div>
    ))}</div><Banner msg={m.msg} err={m.err} /></Card>;
}
function FaqManager({ data }: { data: DashData }) {
  const router = useRouter(); const m = useMsg();
  const [q, setQ] = useState(""); const [a, setA] = useState("");
  const add = async () => { try { await api("/api/admin/faqs", { method: "POST", body: JSON.stringify({ question: q, answer: a, displayOrder: data.faqs.length, isActive: true }) }); m.ok("FAQ added."); setQ(""); setA(""); router.refresh(); } catch (e: any) { m.bad(e.message); } };
  const del = async (id: string) => { try { await api(`/api/admin/faqs?id=${id}`, { method: "DELETE" }); m.ok("FAQ deleted."); router.refresh(); } catch (e: any) { m.bad(e.message); } };
  return <Card><h2 className="font-bold">Homepage FAQs</h2>
    <div className="mt-3 grid gap-3"><TextField id="f-q" label="Question" value={q} set={setQ} /><TextField id="f-a" label="Answer" value={a} set={setA} textarea /></div>
    <div className="mt-3"><Button onClick={add} disabled={!q.trim() || !a.trim()}>Add FAQ</Button></div><Banner msg={m.msg} err={m.err} />
    <ul className="mt-4 divide-y divide-line">{data.faqs.map(f => <li key={f.id} className="flex gap-2 py-2 text-sm"><span className="flex-1"><strong>{f.question}</strong><br /><span className="text-on-surface-variant">{f.answer}</span></span><Button variant="ghost" onClick={() => del(f.id)}>Delete</Button></li>)}</ul>
  </Card>;
}
function ActivityLog({ data }: { data: DashData }) {
  return <Card><h2 className="font-bold">Recent administrative activity</h2>
    {data.activity.length ? <ul className="mt-2 space-y-1.5 text-sm">{data.activity.map(a => <li key={a.id} className="flex flex-wrap gap-2 border-b border-outline-variant py-1.5"><span className="rounded bg-surface-container-low px-2 py-0.5 font-mono text-xs text-on-surface">{a.action}</span><span className="flex-1">{a.description}</span><span className="text-xs text-on-surface-variant">{new Date(a.createdAt).toLocaleString()}</span></li>)}</ul>
      : <p className="mt-1 text-sm text-on-surface-variant">No activity recorded yet (requires a configured database). Logins and edits will appear here and are never shown publicly.</p>}
  </Card>;
}
