import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { AdminSettingsForm } from "@/components/admin-settings";

export const dynamic = "force-dynamic";
const KEYS = ["analytics.retentionDays", "analytics.countryDetection", "reporting.timezone", "GSC_SITE_URL", "GSC_CLIENT_EMAIL", "GSC_PRIVATE_KEY", "BING_SITE_VERIFICATION", "adsense.publisher"];

export default async function AdminSettingsPage() {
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
      <div className="mt-gutter-xl"><AdminSettingsForm initial={initial} gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? ""} /></div>

      <section className="mt-section-md rounded border border-outline-variant bg-surface-container-lowest p-gutter-lg">
        <h2 className="font-headline text-title-lg text-on-surface">Setup instructions</h2>
        <ul className="mt-gutter-sm list-disc space-y-2 pl-5 font-body text-body-sm text-on-surface-variant">
          <li><strong>Google Analytics 4:</strong> create a GA4 property, copy the Measurement ID (G-XXXXXXX) into <code>NEXT_PUBLIC_GA_MEASUREMENT_ID</code>, then rebuild and redeploy.</li>
          <li><strong>Google Search Console:</strong> add the site, verify ownership (set <code>GOOGLE_SITE_VERIFICATION</code> for the meta tag), then submit <code>/sitemap.xml</code> under Sitemaps.</li>
          <li><strong>Search Console API (optional):</strong> create a service account in Google Cloud, enable the Search Console API, add the service-account email as a user of the property, then paste the credentials above.</li>
          <li><strong>Bing Webmaster Tools:</strong> add the site, copy the verification code into <code>BING_SITE_VERIFICATION</code>, and submit <code>/sitemap.xml</code>.</li>
          <li><strong>AdSense:</strong> add the publisher ID after approval; ads only render in the configured placements.</li>
        </ul>
      </section>
    </div>
  );
}
