import { createHmac, randomBytes, scrypt, timingSafeEqual } from "crypto";
import { promisify } from "util";
const scryptAsync = promisify(scrypt) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;
export const SESSION_COOKIE = "dt_admin_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

/** scrypt hash format: scrypt:<saltHex>:<hashHex> — a secure alternative to Argon2id using Node's built-in crypto. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scryptAsync(password, salt, 64);
  return `scrypt:${salt.toString("hex")}:${hash.toString("hex")}`;
}
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith("scrypt:")) {
    const [, saltHex, hashHex] = stored.split(":");
    const expected = Buffer.from(hashHex, "hex");
    const actual = await scryptAsync(password, Buffer.from(saltHex, "hex"), expected.length);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }
  // Constant-time compare for the bootstrap ADMIN_PASSWORD env fallback.
  const a = Buffer.from(password), b = Buffer.from(stored);
  if (a.length !== b.length) { timingSafeEqual(Buffer.alloc(Math.max(a.length, 1)), Buffer.alloc(Math.max(a.length, 1))); return false; }
  return timingSafeEqual(a, b);
}
function secret(): string {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 16) throw new Error("AUTH_SECRET must be set (at least 16 characters). See .env.example.");
  return s;
}
export interface SessionPayload { sub: string; email: string; exp: number; }
export function signSession(email: string): string {
  const payload: SessionPayload = { sub: email, email, exp: Date.now() + SESSION_TTL_MS };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}
export function verifySession(token: string | undefined | null): SessionPayload | null {
  if (!token) return null;
  try {
    const [body, sig] = token.split(".");
    if (!body || !sig) return null;
    const expected = createHmac("sha256", secret()).update(body).digest("base64url");
    const a = Buffer.from(sig), b = Buffer.from(expected);
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as SessionPayload;
    if (!payload.exp || payload.exp < Date.now() || !payload.email) return null;
    return payload;
  } catch { return null; }
}
export function sessionCookieOptions() {
  return { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: SESSION_TTL_MS / 1000 };
}
export function envAdminEmail(): string { return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase(); }
export function envAdminPasswordHash(): string | null {
  return process.env.ADMIN_PASSWORD_HASH || (process.env.ADMIN_PASSWORD ? process.env.ADMIN_PASSWORD : null);
}
