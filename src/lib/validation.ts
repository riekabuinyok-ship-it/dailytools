import { z } from "zod";
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens only.");
export const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(100), email: z.string().email().max(200),
  subject: z.string().trim().max(200).optional().default(""), message: z.string().trim().min(1).max(5000),
});
export const usageSchema = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/).max(80), sessionId: z.string().uuid().or(z.string().max(80)) });
/** Public tool activity recording. Only counters, never tool inputs or visitor identifiers. */
export const toolActivitySchema = z.object({
  metrics: z.record(z.string().max(40), z.number().finite().min(0).max(100000)).optional().default({}),
  durationSeconds: z.number().finite().min(0).max(600).optional(),
});

const intentSchema = z.enum(["informational", "transactional", "navigational", "commercial"]);
export const toolSeoSchema = z.object({
  primaryKeyword: z.string().trim().max(120).default(""),
  secondaryKeywords: z.array(z.string().trim().max(120)).max(12).default([]),
  relatedPhrases: z.array(z.string().trim().max(120)).max(12).default([]),
  searchIntent: intentSchema.default("transactional"),
});
export const toolSchema = z.object({
  name: z.string().trim().min(1).max(120), slug: slugSchema, categorySlug: z.string().min(1),
  shortDescription: z.string().trim().max(500).default(""), fullDescription: z.string().trim().max(5000).default(""),
  seoTitle: z.string().max(200).default(""), seoDescription: z.string().max(500).default(""), instructions: z.string().max(5000).default(""),
  icon: z.string().max(80).default(""), isFeatured: z.coerce.boolean().default(false), isPopular: z.coerce.boolean().default(false),
  isActive: z.coerce.boolean().default(true), displayOrder: z.coerce.number().int().default(0),
  // SEO + indexing controls
  seoKeywords: toolSeoSchema.optional(),
  explanation: z.string().max(5000).default(""), whoItsFor: z.string().max(2000).default(""), limitations: z.string().max(2000).default(""),
  accuracy: z.string().max(2000).default(""),
  example: z.object({ input: z.string().max(500), result: z.string().max(1000) }).optional(),
  faqs: z.array(z.object({ q: z.string().trim().min(1).max(300), a: z.string().trim().min(1).max(2000) })).max(12).optional(),
  noIndex: z.coerce.boolean().default(false), canonicalOverride: z.string().max(300).default(""),
  sitemapInclude: z.coerce.boolean().default(true), isUnavailable: z.coerce.boolean().default(false), faqSchema: z.coerce.boolean().default(false),
});
export const categorySchema = z.object({
  name: z.string().trim().min(1).max(120), slug: slugSchema, description: z.string().max(1000).default(""),
  icon: z.string().max(80).default(""), displayOrder: z.coerce.number().int().default(0), isActive: z.coerce.boolean().default(true),
});
export const settingSchema = z.object({ key: z.string().trim().min(1).max(120), value: z.string().max(5000) });
export const faqSchema = z.object({ question: z.string().trim().min(1).max(300), answer: z.string().trim().min(1).max(2000), displayOrder: z.coerce.number().int().default(0), isActive: z.coerce.boolean().default(true) });

/** Analytics event ingestion (privacy-conscious: no tool inputs, no IP). */
export const analyticsEventSchema = z.object({
  eventType: z.enum([
    "page_view", "tool_view", "tool_use", "tool_result", "tool_copy", "tool_shared",
    "wheel_spin", "name_generated", "age_calculated", "unit_converted",
    "search_performed", "search_result_click", "session_start", "first_visit",
  ]),
  toolSlug: z.string().regex(/^[a-z0-9-]*$/).max(80).optional().default(""),
  categorySlug: z.string().regex(/^[a-z0-9-]*$/).max(80).optional().default(""),
  pagePath: z.string().max(300).optional().default(""),
  referrer: z.string().max(300).optional().default(""),
  sessionId: z.string().min(8).max(80),
  visitorId: z.string().max(80).optional(),
  searchTerm: z.string().max(120).optional(),
  resultsCount: z.number().int().min(0).max(100000).optional(),
  consent: z.boolean().default(false),
});
