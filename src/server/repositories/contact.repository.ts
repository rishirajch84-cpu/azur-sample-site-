import "server-only";
import { requireDb } from "@/lib/prisma";
import type { ContactInput } from "../schemas/contact.schema";

export const contactRepository = {
  create: (d: ContactInput) =>
    requireDb().contactMessage.create({
      data: { name: d.name, email: d.email, phone: d.phone, subject: d.subject, message: d.message },
      select: { id: true },
    }),
  findRecentDuplicate: (email: string, message: string, minutes = 10) =>
    requireDb().contactMessage.findFirst({
      where: { email, message, createdAt: { gte: new Date(Date.now() - minutes * 60_000) } },
      select: { id: true },
    }),
};
