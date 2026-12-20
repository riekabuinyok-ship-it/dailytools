import { PrismaClient } from "@prisma/client";
declare global { var __prisma: PrismaClient | undefined; }
/** Returns null when DATABASE_URL is unset so the public site works without a database. */
export function getPrisma(): PrismaClient | null {
  if (!process.env.DATABASE_URL) return null;
  globalThis.__prisma ??= new PrismaClient({ log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"] });
  return globalThis.__prisma;
}
export const hasDatabase = () => Boolean(process.env.DATABASE_URL);
