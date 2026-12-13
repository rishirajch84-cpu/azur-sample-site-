import { z } from "zod";
import { emailField, honeypot, longText, nameField, optional, phoneField, vehicleSlugField } from "@/lib/validation";

export const enquiryTypes = ["GENERAL", "SPECIFICATIONS", "PRICING", "CONFIGURATION", "DELIVERY", "OTHER"] as const;

export const enquirySchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  vehicleSlug: vehicleSlugField,
  enquiryType: z.enum(enquiryTypes),
  message: optional(longText(1, 2000)),
  website: honeypot,
});
export type EnquiryInput = z.output<typeof enquirySchema>;
