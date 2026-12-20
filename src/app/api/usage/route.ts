import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { getPrisma } from "@/lib/prisma";
import { usageSchema } from "@/lib/validation";
// Privacy-conscious: stores only the tool slug and a hashed opaque session id. No tool inputs.
export async function POST(req: Request) {
  const parsed = usageSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  const prisma = getPrisma();
  if (!prisma) return NextResponse.json({ ok: true, stored: false });
  try {
    const sessionHash = createHash("sha256").update(parsed.data.sessionId).digest("hex").slice(0, 32);
    const tool = await prisma.tool.findFirst({ where: { slug: parsed.data.slug }, select: { id: true } });
    await prisma.toolUsage.create({ data: { toolSlug: parsed.data.slug, toolId: tool?.id ?? null, anonymousSessionId: sessionHash } });
    return NextResponse.json({ ok: true, stored: true });
  } catch { return NextResponse.json({ ok: true, stored: false }); }
}
