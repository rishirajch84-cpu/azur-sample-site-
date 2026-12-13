import { z } from "zod";
import { emailField, honeypot, nameField, optional, phoneField, shortText, vehicleSlugField, validateFutureDate } from "@/lib/validation";

export const testDriveSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  vehicleSlug: vehicleSlugField,
  preferredDate: z.string().refine((v) => validateFutureDate(v), { message: "Choose a valid date from today up to 180 days ahead (YYYY-MM-DD)" }),
  preferredTime: optional(z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM (24-hour)")),
  location: optional(shortText(200)),
  website: honeypot,
});
export type TestDriveInput = z.output<typeof testDriveSchema>;
