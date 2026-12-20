import { NextResponse } from "next/server";
import { TOOLS } from "@/data/tools";
import { getCachedToolStatistics } from "@/lib/tool-stats-server";
import { getToolStatSpec } from "@/lib/tool-stats";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

/** Public aggregate statistics for one tool. No visitor identifiers, event rows or admin data. */
export async function GET(req: Request, { params }: { params: { slug: string } }) {
  const slug = params.slug;
  const spec = getToolStatSpec(slug);
  const tool = TOOLS.find(t => t.slug === slug);
  if (!spec || !tool) return NextResponse.json({ error: "Unknown tool." }, { status: 404 });

  const limit = rateLimit(`tool-stats:${clientIp(req)}`, 60, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429, headers: { "Retry-After": String(limit.retryAfterSec) } });
  }

  const value = await getCachedToolStatistics(slug, tool.name);
  return NextResponse.json(value, {
    headers: { "Cache-Control": "public, max-age=15, stale-while-revalidate=45" },
  });
}
