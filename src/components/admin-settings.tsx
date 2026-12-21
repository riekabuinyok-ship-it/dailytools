"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Label, Select } from "@/components/ui";

type Values = Record<string, string>;

/** Safe connection metadata only — never tokens, secrets or client credentials. */
export interface GscStatus {
  connected: boolean;
  accountEmail: string;
  siteUrl: string;
  connectedAt: string;
  oauthConfigured: boolean;
  encryptionConfigured: boolean;
  databaseConfigured: boolean;
}

export interface GscNotice { kind: "success" | "error"; message: string }

const SECTIONS: { title: string; note?: string; keys: [string, string, "text" | "password" | "number" | "select", string[]?][] }[] = [
  { title: "Analytics", note: "Analytics only run with visitor consent. Retention controls how long raw events are kept.", keys: [
    ["analytics.retentionDays", "Analytics retention (days)", "number"],
    ["analytics.countryDetection", "Country detection (CDN header)", "select", ["true", "false"]],
    ["reporting.timezone", "Reporting time zone", "text"],
  ]},
  { title: "Verification & advertising", keys: [
    ["BING_SITE_VERIFICATION", "Bing Webmaster verification code", "text"],
    ["adsense.publisher", "AdSense publisher ID (pub-…)", "text"],
  ]},
];

export function AdminSettingsForm({ initial, gaId, gsc, notice }: { initial: Values; gaId: string; gsc: GscStatus; notice: GscNotice | null }) {
  const router = useRouter();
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
  const disconnect = async () => {
    setBusy(true); setMsg(""); setErr("");
    try {
      const r = await fetch("/api/admin/gsc/disconnect", { method: "POST" });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error ?? "Could not disconnect Google Search Console.");
      setMsg("Google Search Console disconnected.");
      router.refresh();
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };

  const canConnect = gsc.oauthConfigured && gsc.encryptionConfigured && gsc.databaseConfigured;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-title-lg text-on-surface">Google Analytics 4</h2>
        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
          Measurement ID is read from the <code>NEXT_PUBLIC_GA_MEASUREMENT_ID</code> environment variable at build time:{" "}
          <strong>{gaId || "not configured"}</strong>. Analytics never initialise with a missing or invalid ID, and only load after analytics consent.
        </p>
      </section>

      {/* Google Search Console — OAuth 2.0 connection */}
      <section className="rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-title-lg text-on-surface">Google Search Console</h2>
        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
          Connect your own Google account to show real search performance. Access is read-only and limited to Search Console; the refresh token is encrypted on the server and never sent to the browser.
        </p>

        {notice && (
          <p role={notice.kind === "error" ? "alert" : "status"} className={`mt-gutter-md rounded border border-outline-variant px-gutter-md py-3 font-body text-body-sm ${notice.kind === "error" ? "bg-tertiary-container text-on-tertiary-container" : "bg-secondary-container text-on-secondary-container"}`}>
            {notice.message}
          </p>
        )}

        <dl className="mt-gutter-md grid grid-cols-1 gap-gutter-md sm:grid-cols-3">
          <div>
            <dt className="font-mono text-label-sm uppercase text-on-surface-variant">Status</dt>
            <dd className="mt-gutter-xs font-body text-body-md text-on-surface">{gsc.connected ? "Connected" : "Not connected"}</dd>
          </div>
          <div>
            <dt className="font-mono text-label-sm uppercase text-on-surface-variant">Google account</dt>
            <dd className="mt-gutter-xs font-body text-body-md text-on-surface">{gsc.connected ? (gsc.accountEmail || "Not available") : "—"}</dd>
          </div>
          <div>
            <dt className="font-mono text-label-sm uppercase text-on-surface-variant">Property</dt>
            <dd className="mt-gutter-xs break-words font-body text-body-md text-on-surface">{gsc.siteUrl}</dd>
          </div>
        </dl>
        {gsc.connected && gsc.connectedAt && (
          <p className="mt-gutter-sm font-mono text-label-sm text-on-surface-variant">Connected {new Date(gsc.connectedAt).toLocaleString()}</p>
        )}

        {!canConnect && (
          <p className="mt-gutter-md rounded border border-outline-variant bg-surface-container-low px-gutter-md py-3 font-body text-body-sm text-on-surface-variant">
            Connecting is unavailable until the server is configured:{" "}
            {!gsc.oauthConfigured && <>OAuth client variables (<code>GSC_OAUTH_CLIENT_ID</code>, <code>GSC_OAUTH_CLIENT_SECRET</code>, <code>GSC_OAUTH_REDIRECT_URI</code>) are missing. </>}
            {!gsc.encryptionConfigured && <><code>GSC_TOKEN_ENCRYPTION_KEY</code> is missing or is not a 32-byte base64 key. </>}
            {!gsc.databaseConfigured && <>No database is configured.</>}
          </p>
        )}

        <div className="mt-gutter-md flex flex-wrap items-center gap-gutter-sm">
          {!gsc.connected && (
            canConnect ? (
              <a href="/api/admin/gsc/connect" className="inline-flex items-center justify-center rounded-sm bg-primary px-gutter-lg py-2.5 font-body text-label-lg text-on-primary transition-colors duration-state-change hover:bg-primary-container">
                Connect Google Search Console
              </a>
            ) : (
              <span className="inline-flex cursor-not-allowed items-center justify-center rounded-sm bg-primary px-gutter-lg py-2.5 font-body text-label-lg text-on-primary opacity-50" aria-disabled="true">
                Connect Google Search Console
              </span>
            )
          )}
          {gsc.connected && <Button variant="secondary" onClick={disconnect} disabled={busy}>Disconnect Google</Button>}
        </div>

        <div className="mt-gutter-lg flex flex-wrap items-end gap-gutter-sm">
          <div className="min-w-64 flex-1">
            <Label htmlFor="s-GSC_SITE_URL">Property URL (verified URL-prefix property)</Label>
            <Input id="s-GSC_SITE_URL" type="text" value={values.GSC_SITE_URL ?? ""} onChange={e => setValues(v => ({ ...v, GSC_SITE_URL: e.target.value }))} placeholder="https://www.dailytools.art/" />
          </div>
          <Button variant="secondary" onClick={() => save("GSC_SITE_URL")} disabled={busy}>Save</Button>
        </div>
        <p className="mt-gutter-xs font-body text-body-sm text-on-surface-variant">
          Use the verified URL-prefix property including the trailing slash. Domain properties (<code>sc-domain:</code>) are not supported.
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
