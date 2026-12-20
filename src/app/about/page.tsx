import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import { PageHeader } from "@/components/page-header";
export const metadata: Metadata = pageMetadata({ title: "About DailyTools", description: "DailyTools is a free collection of everyday online tools — word tools, age calculators, name generators, random wheels and unit converters.", path: "/about" });
export default function AboutPage() {
  return (
    <div>
      <PageHeader eyebrow="Our story" title="About DailyTools" description="Everyday tools. One simple destination." />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="surface prose p-6 sm:p-10">
          <p>DailyTools brings five kinds of free online utilities together in one fast, mobile-friendly website: <strong>Word Tools</strong> (unscramblers, finders, solvers and counters), <strong>Age Calculators</strong> (exact calendar-based results), <strong>Name Generators</strong> (people, babies, businesses, usernames, fantasy worlds and teams), <strong>Random Wheels &amp; Pickers</strong> (fair spins and draws using secure randomness), and <strong>Unit Converters</strong> (length, weight, temperature and more, with formulas shown).</p>
          <h2>How we work</h2>
          <p>Every tool is a real, working implementation that runs locally in your browser — no sign-up, no paid APIs, and your inputs are not stored. Word tools search a bundled dictionary rather than inventing words, converters use standard published factors, and age tools use true calendar arithmetic including leap years.</p>
          <h2>Why free?</h2>
          <p>DailyTools is supported by advertising so the tools can stay free for everyone, worldwide. Optional premium features (such as an ad-free experience or saved collections) may be added in future, but the core tools will remain free.</p>
          <h2>Contact</h2>
          <p>Questions, corrections or ideas? Visit our <a href="/contact">contact page</a>.</p>
        </div>
      </div>
    </div>
  );
}
