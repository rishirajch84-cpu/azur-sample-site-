import "server-only";
import { confirmToCustomer, unsubscribeUrl } from "@/lib/email";
import { logger } from "@/lib/logger";
import { newsletterRepository } from "../repositories/newsletter.repository";
import type { NewsletterInput } from "../schemas/newsletter.schema";

export async function subscribe(input: NewsletterInput) {
  const existing = await newsletterRepository.findByEmail(input.email);

  if (existing?.status === "ACTIVE") return { alreadySubscribed: true };

  let token: string;
  if (existing) {
    token = (await newsletterRepository.resubscribe(existing.id)).unsubscribeToken;
  } else {
    try {
      token = (await newsletterRepository.create(input.email)).unsubscribeToken;
    } catch (e) {
      // Race: unique constraint hit by a concurrent request → treat as already subscribed.
      if (typeof e === "object" && e && "code" in e && (e as { code: string }).code === "P2002") return { alreadySubscribed: true };
      throw e;
    }
  }

  const mail = await confirmToCustomer({
    to: input.email,
    name: "subscriber",
    subject: "Welcome to AURA",
    body: `You are subscribed to AURA updates. To unsubscribe at any time: ${unsubscribeUrl(token)}`,
  });
  logger.info("newsletter.subscribed", { email: mail.status });
  return { alreadySubscribed: false };
}

export async function unsubscribe(token: string) {
  if (!/^[a-z0-9]{20,40}$/i.test(token)) return false;
  return (await newsletterRepository.unsubscribeByToken(token)) > 0 || (await newsletterRepository.existsByToken(token));
}
