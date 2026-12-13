import { z } from "zod";
import { emailField, honeypot, longText, nameField, optional, phoneField, shortText } from "@/lib/validation";

export const contactSchema = z.object({
  name: nameField,
  email: emailField,
  phone: optional(phoneField),
  subject: optional(shortText(150)),
  message: longText(10, 4000),
  website: honeypot,
});
export type ContactInput = z.output<typeof contactSchema>;
