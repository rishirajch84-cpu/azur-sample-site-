import { beforeEach, describe, expect, it } from "vitest";
import { __resetRateLimitForTests, rateLimit } from "@/lib/rate-limit";

beforeEach(() => __resetRateLimitForTests());

describe("rateLimit", () => {
  it("blocks after max hits and recovers after the window", () => {
    const t = 1_000_000;
    expect(rateLimit("k", 2, 60, t).allowed).toBe(true);
    expect(rateLimit("k", 2, 60, t + 1).allowed).toBe(true);
    const blocked = rateLimit("k", 2, 60, t + 2);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
    expect(rateLimit("k", 2, 60, t + 61_000).allowed).toBe(true);
  });
  it("isolates keys", () => {
    expect(rateLimit("a", 1, 60).allowed).toBe(true);
    expect(rateLimit("b", 1, 60).allowed).toBe(true);
  });
});
