/**
 * Unique, tool-specific page content.
 *
 * Every public tool page needs original copy: an introductory paragraph, instructions that
 * describe that specific tool, a reproducible example, honest accuracy notes and at least four
 * unique FAQs. Administrators can override these values from the admin SEO dashboard.
 */
import { WORD_TOOLS_CONTENT } from "./content/word-tools";
import { AGE_TOOLS_CONTENT } from "./content/age-calculators";
import { NAME_TOOLS_CONTENT } from "./content/name-generators";
import { WHEEL_TOOLS_CONTENT } from "./content/random-wheels";
import { CONVERTER_TOOLS_CONTENT } from "./content/unit-converters";

export interface ToolExample {
  /** Exactly what to type or select in the tool. */
  input: string;
  /** What the tool actually returns for that input. */
  result: string;
}

export interface ToolFaq {
  q: string;
  a: string;
}

export interface ToolContent {
  /** Original introductory paragraph rendered under the H1. */
  intro: string;
  /** Ordered, tool-specific steps (3–5). */
  instructions: string[];
  /** A concrete example that can be reproduced in the tool. */
  example: ToolExample;
  /** At least four unique, tool-specific questions and answers. */
  faqs: ToolFaq[];
  /** Accuracy information and honest limitations specific to this tool. */
  accuracy: string;
}

export const TOOL_CONTENT: Record<string, ToolContent> = {
  ...WORD_TOOLS_CONTENT,
  ...AGE_TOOLS_CONTENT,
  ...NAME_TOOLS_CONTENT,
  ...WHEEL_TOOLS_CONTENT,
  ...CONVERTER_TOOLS_CONTENT,
};

export function getToolContent(slug: string): ToolContent | null {
  return TOOL_CONTENT[slug] ?? null;
}
