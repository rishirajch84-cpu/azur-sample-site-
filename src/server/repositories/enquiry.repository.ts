import "server-only";
import { requireDb } from "@/lib/prisma";
import type { EnquiryInput } from "../schemas/enquiry.schema";

export const enquiryRepository = {
  create: (d: EnquiryInput) =>
    requireDb().vehicleEnquiry.create({
      data: { name: d.name, email: d.email, phone: d.phone, vehicleSlug: d.vehicleSlug, enquiryType: d.enquiryType, message: d.message },
      select: { id: true, status: true },
    }),
  findRecentDuplicate: (email: string, vehicleSlug: string, enquiryType: EnquiryInput["enquiryType"], minutes = 10) =>
    requireDb().vehicleEnquiry.findFirst({
      where: { email, vehicleSlug, enquiryType, createdAt: { gte: new Date(Date.now() - minutes * 60_000) } },
      select: { id: true, status: true },
    }),
};
