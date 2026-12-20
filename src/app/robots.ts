import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/content";
export const revalidate = 3600;
export default async function robots(): Promise<MetadataRoute.Robots> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://dailytools.example";
  const content = await getSiteContent();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
    ...(content.maintenance ? {} : {}),
  };
}
