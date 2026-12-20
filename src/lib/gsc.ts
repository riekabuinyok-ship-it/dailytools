import { createSign } from "crypto";
import { getPrisma } from "./prisma";

/**
 * Optional Google Search Console API integration (service account).
 * Credentials come from environment variables or admin settings; nothing is fabricated when
 * they are missing — callers must show setup instructions instead.
 */
export interface GscRow { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }

async function setting(key: string): Promise<string> {
  const env = process.env[key];
  if (env) return env;
  const prisma = getPrisma();
  if (!prisma) return "";
  try { return (await prisma.siteSetting.findUnique({ where: { key } }))?.value ?? ""; } catch { return ""; }
}

export async function getGscCredentials() {
  const [siteUrl, clientEmail, privateKey] = await Promise.all([
    setting("GSC_SITE_URL"), setting("GSC_CLIENT_EMAIL"), setting("GSC_PRIVATE_KEY"),
  ]);
  return { siteUrl, clientEmail, privateKey: privateKey.replace(/\\n/g, "\n") };
}
export async function isGscConfigured(): Promise<boolean> {
  const c = await getGscCredentials();
  return Boolean(c.siteUrl && c.clientEmail && c.privateKey);
}

function base64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function getAccessToken(clientEmail: string, privateKey: string): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64url(JSON.stringify({
    iss: clientEmail,
    scope: "https://www.googleapis.com/auth/webmasters.readonly",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600,
  }));
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claims}`);
  const signature = base64url(signer.sign(privateKey));
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${header}.${claims}.${signature}` }),
  });
  if (!res.ok) throw new Error(`Search Console auth failed (${res.status})`);
  const data = (await res.json()) as { access_token: string };
  return data.access_token;
}

export async function getSearchAnalytics(opts: { startDate: string; endDate: string; dimensions: string[]; rowLimit?: number }): Promise<GscRow[] | null> {
  const { siteUrl, clientEmail, privateKey } = await getGscCredentials();
  if (!siteUrl || !clientEmail || !privateKey) return null;
  const token = await getAccessToken(clientEmail, privateKey);
  const res = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ startDate: opts.startDate, endDate: opts.endDate, dimensions: opts.dimensions, rowLimit: opts.rowLimit ?? 25 }),
  });
  if (!res.ok) throw new Error(`Search Console query failed (${res.status})`);
  const data = (await res.json()) as { rows?: { keys: string[]; clicks: number; impressions: number; ctr: number; position: number }[] };
  return (data.rows ?? []).map(r => ({ keys: r.keys, clicks: r.clicks, impressions: r.impressions, ctr: r.ctr, position: r.position }));
}
