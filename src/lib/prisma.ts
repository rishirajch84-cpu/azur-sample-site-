import "server-only";
import { PrismaClient } from "@prisma/client";
import { AppError } from "./api-response";
import { getEnv } from "./env";

const g = globalThis as unknown as { __prisma?: PrismaClient };

/** Returns null when DATABASE_URL is not configured. */
export function getPrisma(): PrismaClient | null {
  if (!getEnv().DATABASE_URL) return null;
  if (!g.__prisma) g.__prisma = new PrismaClient();
  return g.__prisma;
}

/** For repositories: fail loudly (503) instead of pretending persistence works. */
export function requireDb(): PrismaClient {
  const db = getPrisma();
  if (!db) {
    throw new AppError("DATABASE_UNAVAILABLE", 503, "This service is temporarily unavailable. Please try again later.");
  }
  return db;
}
