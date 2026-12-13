import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

/* eslint-disable @typescript-eslint/no-explicit-any */
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), connection: async () => {} }));
const db = vi.hoisted(() => ({
  contact: [] as any[], enquiry: [] as any[], drive: [] as any[], subs: [] as any[],
  failQuery: false, n: 0,
  reset() { this.contact = []; this.enquiry = []; this.drive = []; this.subs = []; this.failQuery = false; },
}));

vi.mock("@prisma/client", () => {
  const id = (p: string) => `${p}${++db.n}`.padEnd(25, "x");
  const match = (r: any, where: any) =>
    Object.entries(where).every(([k, v]: [string, any]) => {
      if (v && typeof v === "object" && !(v instanceof Date)) {
        if ("gte" in v) return r[k] >= v.gte;
        if ("in" in v) return v.in.includes(r[k]);
      }
      if (v instanceof Date) return r[k] instanceof Date && r[k].getTime() === v.getTime();
      return r[k] === v;
    });
  const sel = (r: any, s?: any) => (s ? Object.fromEntries(Object.keys(s).map((k) => [k, r[k]])) : r);
  class PrismaClient {
    contactMessage = {
      create: async ({ data, select }: any) => { const r = { id: id("c"), status: "NEW", createdAt: new Date(), ...data }; db.contact.push(r); return sel(r, select); },
      findFirst: async ({ where, select }: any) => { const r = db.contact.find((x) => match(x, where)); return r ? sel(r, select) : null; },
    };
    vehicleEnquiry = {
      create: async ({ data, select }: any) => { const r = { id: id("e"), status: "PENDING", createdAt: new Date(), ...data }; db.enquiry.push(r); return sel(r, select); },
      findFirst: async ({ where, select }: any) => { const r = db.enquiry.find((x) => match(x, where)); return r ? sel(r, select) : null; },
    };
    testDriveRequest = {
      create: async ({ data, select }: any) => { const r = { id: id("d"), status: "PENDING", createdAt: new Date(), ...data }; db.drive.push(r); return sel(r, select); },
      findFirst: async ({ where, select }: any) => { const r = db.drive.find((x) => match(x, where)); return r ? sel(r, select) : null; },
    };
    newsletterSubscriber = {
      findUnique: async ({ where }: any) => db.subs.find((x) => x.email === where.email) ?? null,
      create: async ({ data, select }: any) => {
        if (db.subs.some((x) => x.email === data.email)) throw Object.assign(new Error("dup"), { code: "P2002" });
        const r = { id: id("n"), status: "ACTIVE", unsubscribeToken: id("tok"), ...data }; db.subs.push(r); return sel(r, select);
      },
      update: async ({ where, data, select }: any) => { const r = db.subs.find((x) => x.id === where.id); Object.assign(r, data); return sel(r, select); },
      updateMany: async ({ where, data }: any) => { const rs = db.subs.filter((x) => match(x, where)); rs.forEach((r) => Object.assign(r, data)); return { count: rs.length }; },
      count: async ({ where }: any) => db.subs.filter((x) => match(x, where)).length,
    };
    $queryRaw = async () => { if (db.failQuery) throw new Error("down"); return [{ "?column?": 1 }]; };
  }
  return { PrismaClient };
});

const EMAIL_ENV = { EMAIL_PROVIDER: "resend", EMAIL_API_KEY: "k", EMAIL_FROM: "AURA <a@x.com>", BUSINESS_EMAIL: "biz@x.com" };
let ipN = 0;
const nextIp = () => `10.0.${Math.floor(++ipN / 250)}.${ipN % 250}`;

async function load(env: Record<string, string> = {}) {
  for (const k of ["DATABASE_URL", "EMAIL_PROVIDER", "EMAIL_API_KEY", "EMAIL_FROM", "BUSINESS_EMAIL"]) delete process.env[k];
  Object.assign(process.env, { RATE_LIMIT_MAX_REQUESTS: "50", RATE_LIMIT_WINDOW_SECONDS: "60", LOG_LEVEL: "error" }, env);
  vi.resetModules();
  return {
    contact: (await import("@/app/api/contact/route")).POST,
    enquiries: (await import("@/app/api/enquiries/route")).POST,
    drive: (await import("@/app/api/test-drive/route")).POST,
    news: (await import("@/app/api/newsletter/route")).POST,
    unsub: (await import("@/app/api/newsletter/unsubscribe/route")).GET,
    health: (await import("@/app/api/health/route")).GET,
    vehicles: (await import("@/app/api/vehicles/route")).GET,
    vehicle: (await import("@/app/api/vehicles/[slug]/route")).GET,
    proxy: (await import("@/proxy")).proxy,
  };
}

const post = (url: string, body: unknown, headers: Record<string, string> = {}, ip = nextIp()) =>
  new NextRequest(`http://localhost${url}`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip, ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });

const DB = { DATABASE_URL: "postgresql://u:p@localhost:5432/d" };
const contactBody = { name: "Jane Doe", email: "jane@example.com", message: "I would like more information please." };
const future = () => new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);
const past = () => new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);

beforeEach(() => { db.reset(); vi.restoreAllMocks(); });

describe("request pipeline", () => {
  it("415 for non-JSON content type", async () => {
    const r = await load(DB);
    const res = await r.contact(new NextRequest("http://localhost/api/contact", { method: "POST", headers: { "content-type": "text/plain" }, body: "x" }));
    expect(res.status).toBe(415);
  });
  it("400 for invalid JSON and for non-object JSON", async () => {
    const r = await load(DB);
    expect((await r.contact(post("/api/contact", "{bad"))).status).toBe(400);
    expect((await r.contact(post("/api/contact", "[1,2]"))).status).toBe(400);
  });
  it("413 for oversized body", async () => {
    const r = await load(DB);
    const res = await r.contact(post("/api/contact", { ...contactBody, message: "a".repeat(20_000) }));
    expect(res.status).toBe(413);
  });
  it("422 with field details, no raw internals", async () => {
    const r = await load(DB);
    const res = await r.contact(post("/api/contact", { name: "J", email: "bad", message: "x" }));
    const j = await res.json();
    expect(res.status).toBe(422);
    expect(j.success).toBe(false);
    expect(j.error.code).toBe("VALIDATION_ERROR");
    expect(j.error.details.map((d: any) => d.field).sort()).toEqual(["email", "message", "name"]);
  });
  it("honeypot returns success but stores nothing", async () => {
    const r = await load(DB);
    const res = await r.contact(post("/api/contact", { ...contactBody, website: "http://spam" }));
    expect(res.status).toBe(200);
    expect(db.contact).toHaveLength(0);
  });
  it("429 with Retry-After after limit", async () => {
    const r = await load({ ...DB, RATE_LIMIT_MAX_REQUESTS: "3" });
    const ip = nextIp();
    const codes: number[] = [];
    let last: Response | undefined;
    for (let i = 0; i < 5; i++) { last = await r.contact(post("/api/contact", contactBody, {}, ip)); codes.push(last.status); }
    expect(codes.slice(0, 3).every((c) => c < 400)).toBe(true);
    expect(codes.slice(3)).toEqual([429, 429]);
    expect(Number(last!.headers.get("retry-after"))).toBeGreaterThan(0);
  });
});

describe("database availability", () => {
  it("503 (never fake success) when DATABASE_URL missing", async () => {
    const r = await load({});
    const res = await r.contact(post("/api/contact", contactBody));
    const j = await res.json();
    expect(res.status).toBe(503);
    expect(j.error.code).toBe("DATABASE_UNAVAILABLE");
  });
});

describe("contact", () => {
  it("201, persists, dedupes repeated submission", async () => {
    const r = await load(DB);
    expect((await r.contact(post("/api/contact", contactBody))).status).toBe(201);
    expect((await r.contact(post("/api/contact", contactBody))).status).toBe(200);
    expect(db.contact).toHaveLength(1);
  });
  it("email provider failure does NOT lose the saved record", async () => {
    const f = vi.fn().mockResolvedValue(new Response("err", { status: 500 }));
    vi.stubGlobal("fetch", f);
    const r = await load({ ...DB, ...EMAIL_ENV });
    const res = await r.contact(post("/api/contact", contactBody));
    expect(res.status).toBe(201);
    expect(db.contact).toHaveLength(1);
    expect(f).toHaveBeenCalled();
    vi.unstubAllGlobals();
  }, 15_000);
  it("sends escaped email, no header injection", async () => {
    const f = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", f);
    const r = await load({ ...DB, ...EMAIL_ENV });
    await r.contact(post("/api/contact", { ...contactBody, subject: "Hi\r\nBcc: evil@x.com", message: "<script>alert(1)</script> hello there" }));
    const bodies = f.mock.calls.map((c) => JSON.parse((c[1] as any).body));
    const biz = bodies.find((b) => b.to[0] === "biz@x.com");
    expect(biz.subject).not.toMatch(/[\r\n]/);
    expect(biz.html).not.toContain("<script>");
    expect(biz.html).toContain("&lt;script&gt;");
    expect(biz.reply_to).toBe("jane@example.com");
    vi.unstubAllGlobals();
  });
});

describe("enquiries", () => {
  const base = { name: "Jane Doe", email: "jane@example.com", phone: "+91 98765 43210", enquiryType: "GENERAL" };
  it("rejects unknown vehicle", async () => {
    const r = await load(DB);
    expect((await r.enquiries(post("/api/enquiries", { ...base, vehicleSlug: "nope" }))).status).toBe(422);
  });
  it("saves and dedupes", async () => {
    const r = await load(DB);
    expect((await r.enquiries(post("/api/enquiries", { ...base, vehicleSlug: "aura-gt" }))).status).toBe(201);
    expect((await r.enquiries(post("/api/enquiries", { ...base, vehicleSlug: "aura-gt" }))).status).toBe(200);
    expect(db.enquiry).toHaveLength(1);
  });
});

describe("test drive", () => {
  const base = { name: "Jane Doe", email: "jane@example.com", phone: "9876543210", vehicleSlug: "aura-one" };
  it("rejects past date", async () => {
    const r = await load(DB);
    expect((await r.drive(post("/api/test-drive", { ...base, preferredDate: past() }))).status).toBe(422);
  });
  it("returns PENDING, never confirmed, and dedupes", async () => {
    const r = await load(DB);
    const res = await r.drive(post("/api/test-drive", { ...base, preferredDate: future(), preferredTime: "10:30" }));
    const j = await res.json();
    expect(res.status).toBe(201);
    expect(j.data.status).toBe("PENDING");
    expect(j.message.toLowerCase()).toContain("pending");
    expect(j.message.toLowerCase()).not.toContain("confirmed.");
    expect((await r.drive(post("/api/test-drive", { ...base, preferredDate: future() }))).status).toBe(200);
    expect(db.drive).toHaveLength(1);
  });
});

describe("newsletter", () => {
  it("requires consent", async () => {
    const r = await load(DB);
    expect((await r.news(post("/api/newsletter", { email: "a@b.com", consent: false }))).status).toBe(422);
  });
  it("subscribe → duplicate → unsubscribe → resubscribe", async () => {
    const r = await load(DB);
    expect((await r.news(post("/api/newsletter", { email: "A@B.com", consent: true }))).status).toBe(201);
    expect((await r.news(post("/api/newsletter", { email: "a@b.com", consent: true }))).status).toBe(200);
    expect(db.subs).toHaveLength(1);
    const token = db.subs[0].unsubscribeToken;
    const u = await r.unsub(new NextRequest(`http://localhost/api/newsletter/unsubscribe?token=${token}`));
    expect(u.status).toBe(200);
    expect(db.subs[0].status).toBe("UNSUBSCRIBED");
    const again = await r.unsub(new NextRequest(`http://localhost/api/newsletter/unsubscribe?token=${token}`));
    expect(again.status).toBe(200);
    expect((await r.news(post("/api/newsletter", { email: "a@b.com", consent: true }))).status).toBe(201);
    expect(db.subs[0].status).toBe("ACTIVE");
    expect(db.subs).toHaveLength(1);
  });
  it("invalid token → 404", async () => {
    const r = await load(DB);
    expect((await r.unsub(new NextRequest("http://localhost/api/newsletter/unsubscribe?token=nope"))).status).toBe(404);
    expect((await r.unsub(new NextRequest("http://localhost/api/newsletter/unsubscribe"))).status).toBe(404);
  });
});

describe("vehicles + health", () => {
  it("lists and fetches vehicles", async () => {
    const r = await load({});
    const list = await (await r.vehicles()).json();
    expect(list.data.map((v: any) => v.slug)).toEqual(["aura-one", "aura-gt"]);
    expect((await r.vehicle(new NextRequest("http://localhost/api/vehicles/aura-gt"), { params: Promise.resolve({ slug: "aura-gt" }) })).status).toBe(200);
    expect((await r.vehicle(new NextRequest("http://localhost/api/vehicles/x"), { params: Promise.resolve({ slug: "x" }) })).status).toBe(404);
  });
  it("health: not_configured / connected / degraded, no secrets", async () => {
    let r = await load({});
    let j = await (await r.health()).json();
    expect(j.data.database).toBe("not_configured");
    r = await load(DB);
    j = await (await r.health()).json();
    expect(j.data.database).toBe("connected");
    db.failQuery = true;
    j = await (await r.health()).json();
    expect(j.data.status).toBe("degraded");
    expect(JSON.stringify(j)).not.toContain("postgresql://");
  });
});

describe("proxy", () => {
  it("blocks cross-origin POST, allows same-origin, adds headers", async () => {
    const r = await load({});
    const cross = new NextRequest("http://localhost/api/contact", { method: "POST", headers: { origin: "https://evil.com", host: "localhost" } });
    expect(r.proxy(cross).status).toBe(403);
    const same = new NextRequest("http://localhost/api/contact", { method: "POST", headers: { origin: "http://localhost", host: "localhost" } });
    const res = r.proxy(same);
    expect(res.status).toBe(200);
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
  });
});
