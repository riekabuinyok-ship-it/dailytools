import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { runAggregation } from "@/lib/analytics-server";
import { requireAdmin } from "@/lib/admin-guard";

/**
 * Builds daily summaries and applies the retention policy.
 * Callable by an administrator, or by a scheduler with `x-cron-secret` matching CRON_SECRET.
 */
export async function POST(req: Request) {
  const cronSecret = process.env.CRON_SECRET;
  const provided = req.headers.get("x-cron-secret");
  const isCron = Boolean(cronSecret) && provided === cronSecret;
  if (!isCron) {
    const auth = requireAdmin(req);
    if (auth instanceof NextResponse) return auth;
  }
  if (!getPrisma()) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  try {
    const prisma = getPrisma()!;
    const setting = await prisma.siteSetting.findUnique({ where: { key: "analytics.retentionDays" } });
    const retentionDays = Math.max(1, Number(setting?.value ?? 180) || 180);
    const result = await runAggregation(retentionDays);
    return NextResponse.json({ ok: true, ...result });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? "Aggregation failed." }, { status: 500 });
  }
}
