import { describe, expect, it } from "vitest";
import { fail, ok } from "@/lib/api-response";

describe("api-response", () => {
  it("ok has the standard envelope", async () => {
    const res = ok({ id: "1" }, "done", 201);
    expect(res.status).toBe(201);
    expect(await res.json()).toEqual({ success: true, message: "done", data: { id: "1" }, error: null });
  });
  it("fail has the standard envelope", async () => {
    const res = fail("VALIDATION_ERROR", "bad", 422, [{ field: "email" }]);
    expect(res.status).toBe(422);
    expect(await res.json()).toEqual({ success: false, message: "bad", data: null, error: { code: "VALIDATION_ERROR", details: [{ field: "email" }] } });
  });
});
