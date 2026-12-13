import { z } from "zod";
import { emailField, honeypot } from "@/lib/validation";

export const newsletterSchema = z.object({
  email: emailField,
  consent: z.literal(true, { message: "Consent is required to subscribe" }),
  website: honeypot,
});
export type NewsletterInput = z.output<typeof newsletterSchema>;
