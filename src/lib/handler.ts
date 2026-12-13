import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { AppError, fail, ok } from "./api-response";
import { getEnv } from "./env";
import { logger } from "./logger";
import { getClientIp, rateLimit } from "./rate-limit";

const MAX_BODY_BYTES = 16 * 1024;

interface Options<S extends z.ZodTypeAny> {
  name: string;
  schema: S;
  handle: (data: z.output<S>) => Promise<{ message: string; data?: unknown; status?: number }>;
}

/** Shared pipeline: content-type → size → rate limit → JSON → honeypot → validation → service → response. */
export function createPostHandler<S extends z.ZodTypeAny>({ name, schema, handle }: Options<S>) {
  return async function POST(req: NextRequest): Promise<NextResponse> {
    try {
      const env = getEnv();

      if (!(req.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) {
        throw new AppError("UNSUPPORTED_MEDIA_TYPE", 415, "Content-Type must be application/json.");
      }
      const declared = Number(req.headers.get("content-length") ?? 0);
      if (declared > MAX_BODY_BYTES) throw new AppError("PAYLOAD_TOO_LARGE", 413, "Request is too large.");

      const rl = rateLimit(`${name}:${getClientIp(req.headers)}`, env.RATE_LIMIT_MAX_REQUESTS, env.RATE_LIMIT_WINDOW_SECONDS);
      if (!rl.allowed) {
        return fail("RATE_LIMITED", "Too many requests. Please try again shortly.", 429, [], { "Retry-After": String(rl.retryAfterSeconds) });
      }

      const raw = await req.text();
      if (raw.length > MAX_BODY_BYTES) throw new AppError("PAYLOAD_TOO_LARGE", 413, "Request is too large.");

      let json: unknown;
      try {
        json = JSON.parse(raw);
      } catch {
        throw new AppError("INVALID_JSON", 400, "Request body is not valid JSON.");
      }
      if (typeof json !== "object" || json === null || Array.isArray(json)) {
        throw new AppError("INVALID_JSON", 400, "Request body must be a JSON object.");
      }

      // Honeypot: bots fill hidden "website" field. Pretend success, store nothing.
      const trap = (json as Record<string, unknown>).website;
      if (typeof trap === "string" && trap.trim() !== "") {
        logger.info("spam.honeypot", { route: name });
        return ok({}, "Your request has been received.");
      }

      const parsed = schema.safeParse(json);
      if (!parsed.success) {
        const details = parsed.error.issues.map((i) => ({ field: i.path.join("."), message: i.message }));
        throw new AppError("VALIDATION_ERROR", 422, "Please check your submitted information.", details);
      }

      const result = await handle(parsed.data);
      return ok(result.data ?? {}, result.message, result.status ?? 200);
    } catch (err) {
      if (err instanceof AppError) return fail(err.code, err.message, err.status, err.details);
      logger.error("route.unhandled", { route: name, error: err instanceof Error ? err.name : "unknown" });
      return fail("INTERNAL_ERROR", "Something went wrong. Please try again later.", 500);
    }
  };
}
