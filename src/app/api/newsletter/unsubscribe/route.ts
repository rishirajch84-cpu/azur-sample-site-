import { NextRequest, connection } from "next/server";
import { AppError, fail, ok } from "@/lib/api-response";
import { logger } from "@/lib/logger";
import { unsubscribe } from "@/server/services/newsletter.service";


export async function GET(req: NextRequest) {
  await connection();
  try {
    const token = req.nextUrl.searchParams.get("token") ?? "";
    const done = await unsubscribe(token);
    if (!done) return fail("NOT_FOUND", "This unsubscribe link is not valid.", 404);
    return ok({ unsubscribed: true }, "You have been unsubscribed.");
  } catch (err) {
    if (err instanceof AppError) return fail(err.code, err.message, err.status);
    logger.error("unsubscribe.failed");
    return fail("INTERNAL_ERROR", "Something went wrong. Please try again later.", 500);
  }
}
