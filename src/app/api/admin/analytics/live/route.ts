import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-guard";
import { getLiveActivity } from "@/lib/analytics-server";

/** Near-real-time activity (estimated active sessions in the last 5 minutes). */
export async function GET(req: Request) {
  const auth = requireAdmin(req);
  if (auth instanceof NextResponse) return auth;
  const data = await getLiveActivity();
  if (!data) return NextResponse.json({ configured: false, activeSessions: 0, recent: [] });
  return NextResponse.json({ configured: true, ...data });
}
