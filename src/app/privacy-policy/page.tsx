import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page-header";
export const metadata: Metadata = pageMetadata({ title: "Privacy Policy", description: "How DailyTools handles information, cookies, analytics and advertising.", path: "/privacy-policy" });
export default function PrivacyPage() {
  return (
    <div>
      <PageHeader eyebrow="Legal" title="Privacy Policy" description={`Draft for legal review — last updated ${new Date().getFullYear()}. Plain-language summary of what we do and do not collect. Not a certification of legal compliance.`} />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface prose p-6 sm:p-10">
          <h2>Tool inputs stay on your device</h2>
          <p>DailyTools tools run in your browser. The text you count, dates you calculate, names you pick and lists you spin are processed locally and are <strong>not sent to or stored on our servers</strong>. A few preferences may be saved in your browser&apos;s local storage on your device (theme, wheel entries, baby-name favourites, and an anonymous random session identifier used only to count tool usage).</p>
          <h2>Four different kinds of data — and what each one contains</h2>
          <ul>
            <li><strong>Private tool inputs (never collected):</strong> words, names, dates of birth, wheel entries, numbers and any other value you type into a tool. These are processed in your browser only and are never transmitted to us or to any analytics or advertising service.</li>
            <li><strong>Anonymous aggregate usage counts (always recorded):</strong> when you successfully use a tool we increment totals such as “total searches”, “spins today” or “conversions this month”. These counters contain no personal data and no identifiers — only numbers — and they power the public “Worldwide Usage” figures on each tool page. They are kept indefinitely because they cannot identify anyone.</li>
            <li><strong>Page-view counts and an anonymous identifier (always recorded):</strong> each tool page view is counted alongside a randomly generated session identifier stored in your browser. It is not linked to anything you type, is not shared with third parties, and exists so we can tell which tools are visited.</li>
            <li><strong>Optional analytics and advertising cookies (consent only):</strong> detailed event analytics and advertising cookies are loaded only if you accept them in the cookie banner, and you can withdraw consent at any time from “Cookie preferences” in the footer.</li>
          </ul>
          <h2>Information we collect</h2>
          <ul>
            <li><strong>Contact form:</strong> name, email address, subject and message — used only to reply to you. Stored only if database persistence is configured; never sold.</li>
            <li><strong>Anonymous page-view counts:</strong> which tool page was viewed and an opaque session ID, without tool inputs or unnecessary personal data. Used to understand which tools are popular.</li>
            <li><strong>Server logs:</strong> standard technical logs (such as IP address and user agent) may be kept briefly by our hosting provider for security and operation.</li>
            <li><strong>Admin accounts:</strong> administrator name, email, hashed password and activity logs, stored securely and never exposed publicly.</li>
          </ul>
          <h2>Analytics</h2>
          <p>DailyTools runs its own privacy-conscious analytics in PostgreSQL and, when configured, Google Analytics 4. Both only run after you accept analytics in the cookie banner, and you can withdraw consent at any time from “Cookie preferences” in the footer.</p>
          <ul>
            <li><strong>What we record:</strong> page path, tool and category, event type (for example a tool view or successful use), an anonymous session id, device type, browser and operating system family, country code from the CDN edge header, and the referring domain or campaign parameters.</li>
            <li><strong>What we never record:</strong> names, email addresses, dates of birth, words you type, wheel entries or any other tool input — and no raw IP addresses.</li>
            <li><strong>Identifiers:</strong> a session id that expires after 30 minutes of inactivity, and an anonymous visitor id stored only when you consent. We do not fingerprint browsers or attempt to identify you.</li>
            <li><strong>Retention:</strong> raw events are deleted after the configured retention period (180 days by default); daily aggregates are kept longer.</li>
          </ul>
          <h2>Advertising</h2>
          <p>When you accept the cookie banner, DailyTools loads Google AdSense. Google and its partners may use cookies (including the DoubleClick DART cookie) to serve ads based on your visits to this and other websites. You can opt out of personalized advertising via Google Ads Settings. Ads are placed automatically by Google (Auto ads), so individual positions are chosen by Google rather than by us; they never require anything you type into a tool. If you reject or withdraw consent, the AdSense script is not loaded.</p>
          <h2>Cookies</h2>
          <p>See our <a href="/cookie-policy">Cookie Policy</a> for a breakdown. Essential cookies (such as the secure admin session) cannot be disabled without breaking those features.</p>
          <h2>Your rights &amp; contact</h2>
          <p>You may request access to, correction or deletion of personal data we hold about you (for example contact-form messages) by using the <a href="/contact">contact page</a>. We will respond within a reasonable time.</p>
        </div>
      </div>
    </div>
  );
}
