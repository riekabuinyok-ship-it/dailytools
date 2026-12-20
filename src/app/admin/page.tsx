import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { AdminDashboard, type DashData } from "@/components/admin-dashboard";
import { CATEGORIES, HOME_FAQS, TOOLS } from "@/data/tools";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = verifySession(cookies().get(SESSION_COOKIE)?.value);
  if (!session) redirect("/admin/login");
  const prisma = getPrisma();
  const data: DashData = {
    dbAvailable: Boolean(prisma),
    email: session.email,
    counts: { tools: TOOLS.length, active: TOOLS.length, inactive: 0, categories: CATEGORIES.length },
    tools: [],
    categories: [],
    settings: {},
    faqs: HOME_FAQS.map((f, i) => ({ id: "builtin-" + i, question: f.q, answer: f.a, isActive: true })),
    activity: [],
    popularUsage: [],
  };
  if (prisma) {
    try {
      const results = await Promise.all([
        prisma.tool.findMany({ include: { category: { select: { name: true, slug: true } } }, orderBy: [{ displayOrder: "asc" }] }),
        prisma.category.findMany({ orderBy: { displayOrder: "asc" } }),
        prisma.siteSetting.findMany(),
        prisma.fAQ.findMany({ orderBy: { displayOrder: "asc" } }),
        prisma.adminActivity.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
        prisma.toolUsage.groupBy({ by: ["toolSlug"], _count: { _all: true }, orderBy: { _count: { toolSlug: "desc" } }, take: 10 }),
      ]);
      const tools = results[0], categories = results[1], settings = results[2], faqs = results[3], activity = results[4], usage = results[5];
      if (tools.length) {
        data.tools = tools.map(function (t: any) {
          let seoKeywords: any = null;
          if (t.seoKeywords) { try { seoKeywords = JSON.parse(t.seoKeywords); } catch { seoKeywords = null; } }
          return Object.assign({}, t, { seoKeywords });
        });
        data.counts = { tools: tools.length, active: tools.filter(function (t) { return t.isActive; }).length, inactive: tools.filter(function (t) { return !t.isActive; }).length, categories: categories.length };
      }
      data.categories = categories;
      data.settings = Object.fromEntries(settings.map(function (s) { return [s.key, s.value]; }));
      if (faqs.length) data.faqs = faqs;
      data.activity = activity.map(function (a) { return { id: a.id, action: a.action, description: a.description, createdAt: a.createdAt.toISOString() }; });
      data.popularUsage = usage.map(function (u) { return { slug: u.toolSlug, count: u._count._all }; });
    } catch {
      // DB unreachable: fall back to built-in registry data.
    }
  }
  return <AdminDashboard data={data} />;
}
