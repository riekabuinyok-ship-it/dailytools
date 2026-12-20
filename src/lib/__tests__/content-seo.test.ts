import { describe, expect, it } from "vitest";
import { TOOLS } from "@/data/tools";
import { getToolContent } from "@/data/tool-content";
import { shouldIncludeInSitemap, isIndexable } from "@/lib/seo";

/** Content-quality guard rails: every public tool page must be genuinely unique and complete. */
describe("unique per-tool content", () => {
  it("every tool has hand-written content", () => {
    const missing = TOOLS.filter(t => !getToolContent(t.slug)).map(t => t.slug);
    expect(missing).toEqual([]);
  });

  it("each tool has an original intro, tool-specific instructions, a worked example and accuracy notes", () => {
    for (const t of TOOLS) {
      expect(t.fullDescription.length, t.slug).toBeGreaterThan(80);
      expect(t.instructions.length, t.slug).toBeGreaterThanOrEqual(3);
      expect(t.instructions.every(s => s.length > 10), t.slug).toBe(true);
      expect(t.example.input.length, t.slug).toBeGreaterThan(5);
      expect(t.example.result.length, t.slug).toBeGreaterThan(5);
      expect(t.accuracy.length, t.slug).toBeGreaterThan(40);
    }
  });

  it("every tool has at least four unique FAQs", () => {
    for (const t of TOOLS) {
      expect(t.faqs.length, t.slug).toBeGreaterThanOrEqual(4);
      const questions = t.faqs.map(f => f.q.toLowerCase().trim());
      expect(new Set(questions).size, t.slug).toBe(questions.length);
      for (const f of t.faqs) expect(f.a.length, `${t.slug}: ${f.q}`).toBeGreaterThan(30);
    }
  });

  it("no FAQ question is reused across tools", () => {
    const seen = new Map<string, string>();
    const duplicates: string[] = [];
    for (const t of TOOLS) {
      for (const f of t.faqs) {
        const key = f.q.toLowerCase().trim();
        if (seen.has(key)) duplicates.push(`${key} (${seen.get(key)} + ${t.slug})`);
        else seen.set(key, t.slug);
      }
    }
    expect(duplicates).toEqual([]);
  });

  it("intros, instructions and examples are not duplicated between tools", () => {
    const uniq = (values: string[]) => new Set(values.map(v => v.toLowerCase().trim())).size;
    expect(uniq(TOOLS.map(t => t.fullDescription))).toBe(TOOLS.length);
    expect(uniq(TOOLS.map(t => t.instructions.join("|")))).toBe(TOOLS.length);
    expect(uniq(TOOLS.map(t => t.example.input))).toBe(TOOLS.length);
  });

  it("SEO titles and meta descriptions are unique and present", () => {
    const titles = TOOLS.map(t => t.seoTitle ?? `${t.name} — Free Online Tool`);
    const descriptions = TOOLS.map(t => t.seoDescription ?? t.shortDescription);
    expect(new Set(titles).size).toBe(TOOLS.length);
    expect(new Set(descriptions).size).toBe(TOOLS.length);
    for (const title of titles) expect(title.length).toBeLessThanOrEqual(70);
    for (const d of descriptions) expect(d.length).toBeGreaterThan(30);
  });

  it("instructions never describe controls from an unrelated tool", () => {
    const banned: Record<string, RegExp> = {
      "word-unscrambler": /number of teams|allow duplicates|spin the wheel/i,
      "age-calculator": /spin the wheel|blank tiles|number of teams/i,
      "wheel-of-names": /blank tiles|date of birth|allow duplicates/i,
      "length-converter": /spin the wheel|date of birth|blank tiles/i,
    };
    for (const [slug, pattern] of Object.entries(banned)) {
      const tool = TOOLS.find(t => t.slug === slug)!;
      expect(pattern.test(tool.instructions.join(" ")), slug).toBe(false);
    }
  });

  it("content makes accurate privacy statements", () => {
    for (const t of TOOLS) {
      const text = [t.fullDescription, ...t.instructions, ...t.faqs.map(f => f.a)].join(" ");
      expect(/never tracked|no tracking|nothing is recorded|not tracked/i.test(text), t.slug).toBe(false);
    }
  });

  it("every tool page is indexable and included in the sitemap by default", () => {
    for (const t of TOOLS) {
      expect(isIndexable(t), t.slug).toBe(true);
      expect(shouldIncludeInSitemap(t), t.slug).toBe(true);
    }
  });
});
