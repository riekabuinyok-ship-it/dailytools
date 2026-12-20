import type { Metadata } from "next";
import { ContactForm } from "@/components/info-pages";
import { PageHeader } from "@/components/page-header";
export const metadata: Metadata = { title: "Contact Us", description: "Contact DailyTools with questions, corrections or feedback.", alternates: { canonical: "/contact" } };
export default function ContactPage() {
  return (
    <div>
      <PageHeader eyebrow="Get in touch" title="Contact Us" description="Questions, corrections, privacy requests or tool ideas — send us a message and we will reply by email. Please do not include passwords or sensitive personal data." />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface p-6 sm:p-10"><ContactForm /></div>
      </div>
    </div>
  );
}
