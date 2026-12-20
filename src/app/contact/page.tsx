import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { ContactForm } from "@/components/info-pages";
import { PageHeader } from "@/components/page-header";
export const metadata: Metadata = pageMetadata({ title: "Contact Us", description: "Contact DailyTools with questions, corrections, privacy requests or tool ideas. We reply by email and never share your details.", path: "/contact" });
export default function ContactPage() {
  return (
    <div>
      <PageHeader eyebrow="Get in touch" title="Contact Us" description="Questions, corrections, privacy requests or tool ideas — send us a message and we will reply by email. Please do not include passwords or sensitive personal data." />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface p-6 sm:p-10"><ContactForm /></div>
        <section className="mt-10 grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">What to include</h2>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              If you are reporting a problem with a tool, tell us which page you were on, what you entered and what result you expected. That is usually enough for us to reproduce it. For a correction to a calculation or a piece of content, quoting the exact wording helps us fix it quickly.
            </p>
          </div>
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">How we handle your message</h2>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              We use your name, email address and message only to reply to you. We do not add you to a mailing list, and we never sell or share contact details. Privacy requests — access, correction or deletion — are handled through the same form.
            </p>
          </div>
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">Response time</h2>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              We aim to reply within a few working days. Accuracy reports about a tool are prioritised, because a wrong result affects everyone who uses that page.
            </p>
          </div>
          <div>
            <h2 className="font-headline text-title-lg text-on-surface">Before you write</h2>
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              Many common questions are answered on the tool pages themselves — each one lists how it calculates results, its limitations and worked examples. Our privacy and cookie pages explain exactly what is and is not recorded.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
