import "server-only";
import { z } from "zod";

const emptyToUndef = (v: unknown) => (v === "" ? undefined : v);

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_SITE_URL: z.preprocess(emptyToUndef, z.string().url().default("http://localhost:3000")),
  DATABASE_URL: z.preprocess(emptyToUndef, z.string().optional()),
  EMAIL_PROVIDER: z.preprocess(emptyToUndef, z.enum(["resend", "none"]).default("none")),
  EMAIL_API_KEY: z.preprocess(emptyToUndef, z.string().optional()),
  BUSINESS_EMAIL: z.preprocess(emptyToUndef, z.string().email().optional()),
  EMAIL_FROM: z.preprocess(emptyToUndef, z.string().optional()),
  RATE_LIMIT_MAX_REQUESTS: z.preprocess(emptyToUndef, z.coerce.number().int().min(1).max(1000).default(5)),
  RATE_LIMIT_WINDOW_SECONDS: z.preprocess(emptyToUndef, z.coerce.number().int().min(1).max(3600).default(60)),
  LOG_LEVEL: z.preprocess(emptyToUndef, z.enum(["debug", "info", "warn", "error"]).default("info")),
});

export type Env = z.infer<typeof schema>;

let cached: Env | null = null;

export function getEnv(): Env {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    // Names of invalid keys only – never values.
    const keys = parsed.error.issues.map((i) => i.path.join("."));
    throw new Error(`Invalid environment configuration: ${keys.join(", ")}`);
  }
  cached = parsed.data;
  return cached;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(getEnv().DATABASE_URL);
}
