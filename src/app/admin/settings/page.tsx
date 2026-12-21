import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { getConnection } from "@/lib/gsc-oauth";
import { AdminSettingsForm, type GscNotice } from "@/components/admin-settings";

export const dynamic = "force-dynamic";
const KEYS = ["analytics.retentionDays", "analytics.countryDetection", "reporting.timezone", "GSC_SITE_URL", "BING_SITE_VERIFICATION", "adsense.publisher"];

/** Maps the callback's short reason codes to messages that never reveal credentials. */
function noticeFor(gsc?: string, reason?: string): GscNotice | null {
  if (gsc === "connected") return { kind: "success", message: "Google Search Console connected. Search performance will appear in the analytics dashboard." };
  if (gsc !== "error") return null;
  const messages: Record<string, string> = {
    cancelled: "Google authorization was cancelled. Nothing was connected.",
    denied: "Google denied authorization. Nothing was connected.",
    missing_state: "The authorization request could not be verified. Please start again from this page.",
    expired_state: "The authorization request expired. Please start again from this page.",
    invalid_state: "The authorization request could not be verified. Please start again from this page.",
    missing_code: "Google did not return an authorization code. Please try again.",
    invalid_code: "That authorization code is invalid or has already been used. Please connect again.",
    no_refresh_token: "Google did not return a refresh token. Remove DailyTools from your Google account permissions, then connect again.",
    invalid_token_response: "Google returned an unexpected response. Please try again.",
    property_not_accessible: "The connected Google account cannot read the configured Search Console property. Check that the property is verified and that GSC_SITE_URL matches it exactly.",
    not_configured: "Google OAuth is not configured on the server, so the connection could not be started.",
    no_database: "No database is configured, so the connection could not be stored.",
    network_error: "Google could not be reached. Please try again.",
    exchange_failed: "The authorization could not be completed. Please try again.",
  };
  return { kind: "error", message: messages[reason ?? ""] ?? "The authorization could not be completed. Please try again." };
}

export default async function AdminSettingsPage({ searchParams }: { searchParams: { gsc?: string; reason?: string } }) {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  const prisma = getPrisma();
  const initial: Record<string, string> = {};
  if (prisma) {
    try {
      const rows = await prisma.siteSetting.findMany({ where: { key: { in: KEYS } } });
      for (const r of rows) initial[r.key] = r.value;
    } catch { /* database unreachable */ }
  }
  // Only safe metadata is passed to the client component — never tokens or secrets.
  const gsc = await getConnection();
  const notice = noticeFor(searchParams.gsc, searchParams.reason);

  return (
    <div className="mx-auto max-w-4xl px-gutter-md py-section-md lg:px-page-margin">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <span className="font-mono text-label-sm uppercase text-primary">Settings</span>
          <h1 className="mt-gutter-xs font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">Analytics, SEO &amp; integrations</h1>
        </div>
        <Link href="/admin" className="rounded-sm border border-outline-variant bg-surface-container-lowest px-gutter-md py-2 font-body text-label-lg text-on-surface hover:border-primary hover:text-primary">Back to dashboard</Link>
      </div>
      {!prisma && <p className="mt-gutter-lg rounded border border-outline-variant bg-surface-container-lowest p-gutter-md font-body text-body-md text-on-surface-variant">Database not configured — settings cannot be saved. Environment variables still apply.</p>}
      <div className="mt-gutter-xl">
        <AdminSettingsForm initial={initial} gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ""} gsc={gsc} notice={notice} />
      </div>

      <section className="mt-section-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-title-lg text-on-surface">Setup instructions</h2>
        <ul className="mt-gutter-sm list-disc space-y-2 pl-5 font-body text-body-sm text-on-surface-variant">
          <li><strong>Google Analytics 4:</strong> create a GA4 property, copy the Measurement ID (G-XXXXXXX) into <code>NEXT_PUBLIC_GA_MEASUREMENT_ID</code>, then rebuild and redeploy.</li>
          <li><strong>Google Search Console:</strong> add the site, verify ownership (set <code>GOOGLE_SITE_VERIFICATION</code> for the meta tag), then submit <code>/sitemap.xml</code> under Sitemaps.</li>
          <li><strong>Search Console API (OAuth 2.0):</strong> in Google Cloud, create an OAuth client of type <em>Web application</em>, enable the Search Console API, and add the authorized redirect URI <code>https://www.dailytools.art/api/admin/gsc/callback</code>. Set <code>GSC_OAUTH_CLIENT_ID</code>, <code>GSC_OAUTH_CLIENT_SECRET</code>, <code>GSC_OAUTH_REDIRECT_URI</code> and <code>GSC_TOKEN_ENCRYPTION_KEY</code> on the server, then press <em>Connect Google Search Console</em> above and sign in with the account that owns the property.</li>
          <li><strong>Bing Webmaster Tools:</strong> add the site, copy the verification code into <code>BING_SITE_VERIFICATION</code>, and submit <code>/sitemap.xml</code>.</li>
          <li><strong>AdSense:</strong> add the publisher ID after approval; ads only render in the configured placements.</li>
        </ul>
      </section>
    </div>
  );
}
