import { NextResponse } from "next/server";
import { TOOLS } from "@/data/tools";
import { getToolStatistics, invalidateToolStatistics, recordToolActivity } from "@/lib/tool-stats-server";
import { getToolStatSpec, MAX_DURATION_SECONDS, MAX_METRIC_INCREMENT } from "@/lib/tool-stats";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { toolActivitySchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * Records one successful tool activity and returns the refreshed public aggregates.
 * Only counters declared by the tool's own specification are accepted — never tool inputs.
 */
export async function POST(req: Request, { params }: { params: { slug: string } }) {
  const slug = params.slug;
  const spec = getToolStatSpec(slug);
  const tool = TOOLS.find(t => t.slug === slug);
  if (!spec || !tool) return NextResponse.json({ error: "Unknown tool." }, { status: 404 });

  const limit = rateLimit(`tool-activity:${clientIp(req)}`, 120, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }

  const parsed = toolActivitySchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid activity payload." }, { status: 400 });

  // One qualifying activity always counts as exactly one use.
  const increments: Record<string, number> = { uses: 1 };
  for (const [key, raw] of Object.entries(parsed.data.metrics)) {
    if (key === "uses" || !spec.metrics.includes(key as never)) continue;
    const amount = Math.min(Math.max(Math.floor(raw), 0), MAX_METRIC_INCREMENT);
    if (amount > 0) increments[key] = amount;
  }
  if (parsed.data.durationSeconds !== undefined && spec.metrics.includes("durationSeconds")) {
    const seconds = Math.min(Math.max(parsed.data.durationSeconds, 0), MAX_DURATION_SECONDS);
    if (seconds > 0) increments.durationSeconds = seconds;
  }

  const recorded = await recordToolActivity(slug, increments);
  if (!recorded) return NextResponse.json({ error: "Statistics are unavailable right now." }, { status: 503 });

  invalidateToolStatistics(slug);
  return NextResponse.json(await getToolStatistics(slug, tool.name), { headers: { "Cache-Control": "no-store" } });
}
