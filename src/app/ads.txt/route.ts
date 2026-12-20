export async function GET() {
  const publisher = process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID?.replace(/pub-/, "").trim();
  const body = publisher ? `google.com, pub-${publisher}, DIRECT, f08c47fec0942fa0\n` : "# No AdSense publisher configured yet. Add NEXT_PUBLIC_ADSENSE_PUBLISHER_ID.\n";
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
