import { NextResponse } from "next/server";
import { getPrisma } from "@/lib/prisma";
import { analyticsEventSchema } from "@/lib/validation";
import { browserFromUA, classifySource, countryFromHeaders, deviceTypeFromUA, osFromUA } from "@/lib/analytics-server";
import { rateLimit } from "@/lib/rate-limit";

/**
 * First-party analytics ingestion. Stores only aggregate-friendly metadata:
 * no IP addresses, no tool inputs, no names or dates of birth.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = analyticsEventSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid event" }, { status: 400 });
  const d = parsed.data;
  if (!d.consent) return NextResponse.json({ ok: true, stored: false, reason: "no-consent" });

  const limit = rateLimit(`analytics:${d.sessionId}`, 120, 60 * 1000);
  if (!limit.ok) return NextResponse.json({ ok: true, stored: false, reason: "rate-limited" });

  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ ok: true, stored: false, reason: "no-database" });

  try {
    const ua = req.headers.get("user-agent") ?? "";
    const utm = {
      source: typeof body?.utm_source === "string" ? body.utm_source : undefined,
      medium: typeof body?.utm_medium === "string" ? body.utm_medium : undefined,
      campaign: typeof body?.utm_campaign === "string" ? body.utm_campaign : undefined,
    };
    const src = classifySource(d.referrer, utm);
    let toolId: string | null = null, categoryId: string | null = null;
    if (d.toolSlug) {
      const tool = await prisma.tool.findFirst({ where: { slug: d.toolSlug }, select: { id: true, categoryId: true } });
      toolId = tool?.id ?? null; categoryId = tool?.categoryId ?? null;
    }
    await prisma.analyticsEvent.create({
      data: {
        eventType: d.eventType,
        toolId, categoryId, toolSlug: d.toolSlug,
        sessionId: d.sessionId,
        anonymousVisitorId: d.visitorId ?? null,
        pagePath: d.pagePath.slice(0, 300),
        referrerDomain: src.domain, source: src.source, medium: src.medium, campaign: src.campaign,
        deviceType: deviceTypeFromUA(ua), browserFamily: browserFromUA(ua), osFamily: osFromUA(ua),
        countryCode: countryFromHeaders(req.headers),
        searchTerm: d.eventType.startsWith("search") ? (d.searchTerm ?? null) : null,
        resultsCount: d.resultsCount ?? null,
      },
    });
    return NextResponse.json({ ok: true, stored: true });
  } catch {
    return NextResponse.json({ ok: true, stored: false, reason: "error" });
  }
}
