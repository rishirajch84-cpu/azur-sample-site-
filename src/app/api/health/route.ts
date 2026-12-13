import { connection } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { emailConfigStatus } from "@/lib/email";
import { getEnv } from "@/lib/env";
import { getPrisma } from "@/lib/prisma";


async function dbStatus(): Promise<"not_configured" | "connected" | "unreachable"> {
  const db = getPrisma();
  if (!db) return "not_configured";
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    await Promise.race([
      db.$queryRaw`SELECT 1`,
      new Promise((_, rej) => { timer = setTimeout(() => rej(new Error("timeout")), 2000); }),
    ]);
    return "connected";
  } catch {
    return "unreachable";
  } finally {
    clearTimeout(timer);
  }
}

export async function GET() {
  await connection();
  let env;
  try {
    env = getEnv();
  } catch {
    return fail("INTERNAL_ERROR", "Server configuration is invalid.", 500);
  }
  const database = await dbStatus();
  return ok(
    {
      status: database === "unreachable" ? "degraded" : "ok",
      environment: env.NODE_ENV,
      database,
      email: emailConfigStatus().configured ? "configured" : "not_configured",
      version: process.env.npm_package_version ?? null,
      timestamp: new Date().toISOString(),
    },
    "Health check.",
    200,
    { "Cache-Control": "no-store" },
  );
}
