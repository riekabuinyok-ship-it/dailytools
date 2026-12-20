import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page-header";
export const metadata: Metadata = pageMetadata({ title: "Terms of Service", description: "Terms governing your use of DailyTools, including acceptable use, intellectual property, disclaimers and limitation of liability.", path: "/terms" });
export default function TermsPage() {
  return (
    <div>
      <PageHeader eyebrow="Legal" title="Terms of Service" description="Draft for legal review. The short version: use the tools freely, verify anything important, and be kind." />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface prose p-6 sm:p-10">
          <h2>Using DailyTools</h2>
          <p>DailyTools provides free online utilities &ldquo;as is&rdquo;. You may use the tools for personal and commercial purposes. You agree not to misuse the site, attempt to disrupt the service, or misrepresent generated output (for example dictionary results or random draws) as guaranteed.</p>
          <h2>Accuracy</h2>
          <p>We work hard on accuracy — exact conversion factors, calendar-correct age calculations and a real bundled dictionary — but results are provided for convenience and general information. For legal, medical, financial, engineering or official purposes, verify important results with authoritative sources. Time-converter months and years use stated approximations.</p>
          <h2>Random tools</h2>
          <p>Spinning wheels and pickers use browser cryptographically-secure randomness and present results fairly among listed entries. They are suitable for classroom draws, giveaways and decisions among friends. DailyTools is not a gambling service and results must not be represented as certified gambling outcomes.</p>
          <h2>Names and generated content</h2>
          <p>Generated names are suggestions. Business/brand name tools do not check domain, trademark or company-name availability — perform your own checks before adopting a name.</p>
          <h2>Liability</h2>
          <p>To the maximum extent permitted by law, DailyTools is not liable for losses arising from reliance on tool output or service interruptions.</p>
          <h2>Changes</h2>
          <p>These terms may be updated; continued use after changes constitutes acceptance. Questions: see the <a href="/contact">contact page</a>.</p>
        </div>
      </div>
    </div>
  );
}
