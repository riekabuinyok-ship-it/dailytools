"use client";
import { useState } from "react";
import { Button, Input, Label, Select } from "@/components/ui";

type Values = Record<string, string>;
const SECTIONS: { title: string; note?: string; keys: [string, string, "text" | "password" | "number" | "select", string[]?][] }[] = [
  { title: "Analytics", note: "Analytics only run with visitor consent. Retention controls how long raw events are kept.", keys: [
    ["analytics.retentionDays", "Analytics retention (days)", "number"],
    ["analytics.countryDetection", "Country detection (CDN header)", "select", ["true", "false"]],
    ["reporting.timezone", "Reporting time zone", "text"],
  ]},
  { title: "Google Search Console", note: "Optional API access. Credentials are stored server-side and never shown to visitors.", keys: [
    ["GSC_SITE_URL", "Property URL (e.g. https://dailytools.example/)", "text"],
    ["GSC_CLIENT_EMAIL", "Service account email", "text"],
    ["GSC_PRIVATE_KEY", "Service account private key (PEM)", "password"],
  ]},
  { title: "Verification & advertising", keys: [
    ["BING_SITE_VERIFICATION", "Bing Webmaster verification code", "text"],
    ["adsense.publisher", "AdSense publisher ID (pub-…)", "text"],
  ]},
];

export function AdminSettingsForm({ initial, gaId }: { initial: Values; gaId: string }) {
  const [values, setValues] = useState<Values>(initial);
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const save = async (key: string) => {
    setBusy(true); setMsg(""); setErr("");
    try {
      const r = await fetch("/api/admin/settings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ key, value: values[key] ?? "" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? "Could not save setting.");
      setMsg(`Saved ${key}`);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const runAggregation = async () => {
    setBusy(true); setMsg(""); setErr("");
    try {
      const r = await fetch("/api/analytics/aggregate", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? "Aggregation failed.");
      setMsg(`Summaries rebuilt (${d.daysProcessed ?? 0} days, ${d.eventsDeleted ?? 0} old events removed).`);
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-title-lg text-on-surface">Google Analytics 4</h2>
        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
          Measurement ID is read from the <code>NEXT_PUBLIC_GA_MEASUREMENT_ID</code> environment variable at build time:{" "}
          <strong>{gaId || "not configured"}</strong>. Analytics never initialise with a missing or invalid ID, and only load after analytics consent.
        </p>
      </section>

      {SECTIONS.map(section => (
        <section key={section.title} className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
          <h2 className="font-headline text-title-lg text-on-surface">{section.title}</h2>
          {section.note && <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">{section.note}</p>}
          <div className="mt-gutter-md flex flex-col gap-gutter-md">
            {section.keys.map(([key, label, type, options]) => (
              <div key={key} className="flex flex-wrap items-end gap-gutter-sm">
                <div className="min-w-64 flex-1">
                  <Label htmlFor={`s-${key}`}>{label}</Label>
                  {type === "select" ? (
                    <Select id={`s-${key}`} value={values[key] ?? ""} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}>
                      {(options ?? []).map(o => <option key={o} value={o}>{o}</option>)}
                    </Select>
                  ) : (
                    <Input id={`s-${key}`} type={type === "password" ? "password" : type === "number" ? "number" : "text"}
                      value={values[key] ?? ""} onChange={e => setValues(v => ({ ...v, [key]: e.target.value }))}
                      placeholder={type === "password" ? "•••••••• (stored server-side)" : ""} />
                  )}
                </div>
                <Button variant="secondary" onClick={() => save(key)} disabled={busy}>Save</Button>
              </div>
            ))}
          </div>
        </section>
      ))}

      <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-title-lg text-on-surface">Maintenance</h2>
        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">Rebuild daily summaries and apply the retention policy. You can also schedule <code>POST /api/analytics/aggregate</code> with the <code>x-cron-secret</code> header.</p>
        <div className="mt-gutter-md"><Button variant="secondary" onClick={runAggregation} disabled={busy}>Rebuild summaries now</Button></div>
      </section>

      {msg && <p role="status" className="rounded border border-outline-variant bg-secondary-container px-gutter-md py-3 font-body text-body-sm text-on-secondary-container">{msg}</p>}
      {err && <p role="alert" className="rounded border border-outline-variant bg-tertiary-container px-gutter-md py-3 font-body text-body-sm text-on-tertiary-container">{err}</p>}
    </div>
  );
}
