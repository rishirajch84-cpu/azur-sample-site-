// In-memory sliding window. Works per server instance.
// For multi-instance / serverless production, swap the store for Redis/Upstash
// behind the same `rateLimit` signature.
interface Bucket {
  hits: number[];
}
const store = new Map<string, Bucket>();
let lastSweep = 0;

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function rateLimit(key: string, max: number, windowSeconds: number, now = Date.now()): RateLimitResult {
  const windowMs = windowSeconds * 1000;

  if (now - lastSweep > 60_000) {
    lastSweep = now;
    for (const [k, b] of store) {
      if (b.hits.every((t) => now - t > windowMs)) store.delete(k);
    }
  }

  const bucket = store.get(key) ?? { hits: [] };
  bucket.hits = bucket.hits.filter((t) => now - t < windowMs);

  if (bucket.hits.length >= max) {
    const oldest = bucket.hits[0] ?? now;
    store.set(key, bucket);
    return { allowed: false, remaining: 0, retryAfterSeconds: Math.max(1, Math.ceil((oldest + windowMs - now) / 1000)) };
  }

  bucket.hits.push(now);
  store.set(key, bucket);
  return { allowed: true, remaining: max - bucket.hits.length, retryAfterSeconds: 0 };
}

export function __resetRateLimitForTests() {
  store.clear();
}

export function getClientIp(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return headers.get("x-real-ip")?.trim() || "unknown";
}
