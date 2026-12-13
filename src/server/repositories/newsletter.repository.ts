import "server-only";
import { requireDb } from "@/lib/prisma";

export const newsletterRepository = {
  findByEmail: (email: string) => requireDb().newsletterSubscriber.findUnique({ where: { email } }),
  create: (email: string) =>
    requireDb().newsletterSubscriber.create({
      data: { email, consent: true },
      select: { id: true, unsubscribeToken: true },
    }),
  resubscribe: (id: string) =>
    requireDb().newsletterSubscriber.update({
      where: { id },
      data: { status: "ACTIVE", consent: true, unsubscribedAt: null, subscribedAt: new Date() },
      select: { id: true, unsubscribeToken: true },
    }),
  unsubscribeByToken: async (token: string) => {
    const res = await requireDb().newsletterSubscriber.updateMany({
      where: { unsubscribeToken: token, status: "ACTIVE" },
      data: { status: "UNSUBSCRIBED", unsubscribedAt: new Date() },
    });
    return res.count;
  },
  existsByToken: async (token: string) =>
    (await requireDb().newsletterSubscriber.count({ where: { unsubscribeToken: token } })) > 0,
};
