import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page-header";
export const metadata: Metadata = pageMetadata({ title: "Cookie Policy", description: "How DailyTools uses cookies and local storage, which ones are essential, and how to change your analytics and advertising preferences.", path: "/cookie-policy" });
export default function CookiePage() {
  return (
    <div>
      <PageHeader eyebrow="Legal" title="Cookie Policy" description="Draft for legal review. What we store in your browser and why." />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface prose p-6 sm:p-10">
          <h2>What we use</h2>
          <ul>
            <li><strong>Essential:</strong> a secure, HttpOnly session cookie for administrator login (only set when signing in, never for ordinary visitors).</li>
            <li><strong>Preferences (local storage):</strong> theme choice, saved wheel entries, baby-name favourites and an anonymous random session ID for tool-usage counts. Stored on your device only.</li>
            <li><strong>Analytics (if configured):</strong> Google Analytics cookies that measure aggregated traffic. Loaded only after you accept the cookie banner.</li>
            <li><strong>Advertising (if configured):</strong> Google AdSense cookies, including personalized-advertising cookies used by Google and partners. The AdSense script is loaded only after you accept the cookie banner; if you reject or withdraw consent it is not loaded at all.</li>
          </ul>
          <h2>Controlling cookies</h2>
          <p>You can block or delete cookies in your browser settings at any time. Blocking analytics/advertising cookies will not affect tool functionality. Clearing local storage removes saved preferences (theme, wheel entries, favourites).</p>
          <h2>More information</h2>
          <p>See our <a href="/privacy-policy">Privacy Policy</a>. Questions: <a href="/contact">contact us</a>.</p>
        </div>
      </div>
    </div>
  );
}
