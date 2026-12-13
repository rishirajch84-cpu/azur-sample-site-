import "server-only";
import { confirmToCustomer, notifyBusiness } from "@/lib/email";
import { logger } from "@/lib/logger";
import { contactRepository } from "../repositories/contact.repository";
import type { ContactInput } from "../schemas/contact.schema";

export async function submitContact(input: ContactInput) {
  const dup = await contactRepository.findRecentDuplicate(input.email, input.message);
  if (dup) return { id: dup.id, duplicate: true };

  const record = await contactRepository.create(input);

  // Saved first; email is best-effort and never throws.
  const [biz, cust] = await Promise.all([
    notifyBusiness({
      subject: `New contact message${input.subject ? `: ${input.subject}` : ""}`,
      fields: { Name: input.name, Email: input.email, Phone: input.phone, Subject: input.subject, Message: input.message },
      replyTo: input.email,
    }),
    confirmToCustomer({
      to: input.email,
      name: input.name,
      subject: "We have received your message — AURA",
      body: "Thank you for contacting AURA. Your message has been received and our team will respond in due course.",
    }),
  ]);
  logger.info("contact.created", { id: record.id, business: biz.status, customer: cust.status });
  return { id: record.id, duplicate: false };
}
