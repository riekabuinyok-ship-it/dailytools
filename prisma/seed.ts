import { PrismaClient } from "@prisma/client";
import { CATEGORIES, HOME_FAQS, TOOLS } from "../src/data/tools";
import { hashPassword } from "../src/lib/auth";
const prisma = new PrismaClient();
async function main() {
  console.log("Seeding DailyTools…");
  for (const [i, c] of CATEGORIES.entries()) {
    await prisma.category.upsert({ where: { slug: c.slug }, update: { name: c.name, description: c.description, displayOrder: i, isActive: true }, create: { name: c.name, slug: c.slug, description: c.description, displayOrder: i, isActive: true } });
  }
  for (const t of TOOLS) {
    const cat = await prisma.category.findUniqueOrThrow({ where: { slug: t.category } });
    await prisma.tool.upsert({
      where: { categoryId_slug: { categoryId: cat.id, slug: t.slug } },
      update: { name: t.name, shortDescription: t.shortDescription, fullDescription: t.fullDescription, seoTitle: t.seoTitle ?? `${t.name} — Free Online Tool`, seoDescription: t.seoDescription ?? t.shortDescription, instructions: t.instructions.join("\n"), isPopular: !!t.popular, isFeatured: !!t.featured, isActive: true, displayOrder: t.order, faqSchema: true },
      create: { categoryId: cat.id, name: t.name, slug: t.slug, shortDescription: t.shortDescription, fullDescription: t.fullDescription, seoTitle: t.seoTitle ?? `${t.name} — Free Online Tool`, seoDescription: t.seoDescription ?? t.shortDescription, instructions: t.instructions.join("\n"), isPopular: !!t.popular, isFeatured: !!t.featured, isActive: true, displayOrder: t.order, faqSchema: true },
    });
  }
  for (const [i, f] of HOME_FAQS.entries()) {
    const existing = await prisma.fAQ.findFirst({ where: { question: f.q } });
    if (!existing) await prisma.fAQ.create({ data: { question: f.q, answer: f.a, displayOrder: i, isActive: true } });
  }
  const settings: Record<string, string> = {
    "site.name": "DailyTools", "site.tagline": "Everyday tools. One simple destination.",
    "site.title": "DailyTools — Free Online Tools", "site.description": "Free online tools to calculate your age, unscramble words, generate creative names, spin random wheels and convert units. Fast, free and no sign-up — your inputs stay in your browser.",
    "site.contactEmail": process.env.ADMIN_EMAIL ?? "", "site.maintenance": "false",
    "homepage.headline": "Everything You Need, All in One Place.",
    "adsense.publisher": process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID ?? "",
    "seo.robots": "index,follow", "seo.canonical": process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example",
  };
  for (const [key, value] of Object.entries(settings)) await prisma.siteSetting.upsert({ where: { key }, update: { value }, create: { key, value } });
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const hash = process.env.ADMIN_SEED_PASSWORD_HASH ?? (process.env.ADMIN_PASSWORD ? await hashPassword(process.env.ADMIN_PASSWORD) : null);
  if (email && hash) {
    await prisma.adminUser.upsert({ where: { email }, update: { passwordHash: hash, isActive: true }, create: { name: "DailyTools Admin", email, passwordHash: hash, role: "admin", isActive: true } });
    console.log(`Admin user ready: ${email}`);
  } else console.log("Skipping admin seed: set ADMIN_EMAIL and ADMIN_PASSWORD (or ADMIN_SEED_PASSWORD_HASH).");
  console.log(`Seeded ${CATEGORIES.length} categories, ${TOOLS.length} tools, ${HOME_FAQS.length} FAQs.`);
}
main().then(() => prisma.$disconnect()).catch(async e => { console.error(e); await prisma.$disconnect(); process.exit(1); });
