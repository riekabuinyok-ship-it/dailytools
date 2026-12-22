import { adsenseTxtLine } from "@/lib/adsense";

export const dynamic = "force-dynamic";

export async function GET() {
  const line = adsenseTxtLine(process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID);
  const body = line
    ? `${line}\n`
    : "# No AdSense publisher configured yet. Add NEXT_PUBLIC_ADSENSE_PUBLISHER_ID.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
