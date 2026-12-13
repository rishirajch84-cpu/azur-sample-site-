import { describe, expect, it } from "vitest";
import { contactSchema } from "@/server/schemas/contact.schema";
import { enquirySchema } from "@/server/schemas/enquiry.schema";
import { testDriveSchema } from "@/server/schemas/test-drive.schema";
import { newsletterSchema } from "@/server/schemas/newsletter.schema";
import { validateFutureDate } from "@/lib/validation";

const future = () => new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10);
const past = () => new Date(Date.now() - 5 * 86_400_000).toISOString().slice(0, 10);

describe("contactSchema", () => {
  it("accepts and normalises valid input", () => {
    const r = contactSchema.safeParse({ name: "  Jane   Doe ", email: " JANE@Example.com ", message: "Hello, I would like to know more.", phone: "" });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.name).toBe("Jane Doe");
      expect(r.data.email).toBe("jane@example.com");
      expect(r.data.phone).toBeUndefined();
    }
  });
  it("rejects bad email and short message", () => {
    expect(contactSchema.safeParse({ name: "Jo", email: "nope", message: "short" }).success).toBe(false);
  });
});

describe("enquirySchema", () => {
  const base = { name: "Jane Doe", email: "j@x.com", phone: "+91 98765 43210", enquiryType: "GENERAL" };
  it("accepts a known vehicle", () => expect(enquirySchema.safeParse({ ...base, vehicleSlug: "aura-one" }).success).toBe(true));
  it("rejects an unknown vehicle", () => expect(enquirySchema.safeParse({ ...base, vehicleSlug: "aura-x" }).success).toBe(false));
  it("rejects a bad enquiry type", () => expect(enquirySchema.safeParse({ ...base, vehicleSlug: "aura-gt", enquiryType: "HACK" }).success).toBe(false));
});

describe("testDriveSchema", () => {
  const base = { name: "Jane Doe", email: "j@x.com", phone: "9876543210", vehicleSlug: "aura-gt" };
  it("accepts a future date", () => expect(testDriveSchema.safeParse({ ...base, preferredDate: future() }).success).toBe(true));
  it("rejects a past date", () => expect(testDriveSchema.safeParse({ ...base, preferredDate: past() }).success).toBe(false));
  it("rejects impossible dates", () => expect(validateFutureDate("2099-02-31")).toBe(false));
  it("rejects bad time format", () => expect(testDriveSchema.safeParse({ ...base, preferredDate: future(), preferredTime: "25:00" }).success).toBe(false));
});

describe("newsletterSchema", () => {
  it("requires consent === true", () => {
    expect(newsletterSchema.safeParse({ email: "a@b.com", consent: false }).success).toBe(false);
    expect(newsletterSchema.safeParse({ email: "a@b.com" }).success).toBe(false);
    expect(newsletterSchema.safeParse({ email: "a@b.com", consent: true }).success).toBe(true);
  });
});
