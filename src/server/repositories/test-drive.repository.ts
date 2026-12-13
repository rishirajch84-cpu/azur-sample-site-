import "server-only";
import { requireDb } from "@/lib/prisma";
import type { TestDriveInput } from "../schemas/test-drive.schema";

export const testDriveRepository = {
  create: (d: TestDriveInput) =>
    requireDb().testDriveRequest.create({
      data: {
        name: d.name,
        email: d.email,
        phone: d.phone,
        vehicleSlug: d.vehicleSlug,
        preferredDate: new Date(`${d.preferredDate}T00:00:00.000Z`),
        preferredTime: d.preferredTime,
        location: d.location,
      },
      select: { id: true, status: true },
    }),
  findDuplicate: (email: string, vehicleSlug: string, preferredDate: string) =>
    requireDb().testDriveRequest.findFirst({
      where: {
        email,
        vehicleSlug,
        preferredDate: new Date(`${preferredDate}T00:00:00.000Z`),
        status: { in: ["PENDING", "CONTACTED", "SCHEDULED"] },
      },
      select: { id: true, status: true },
    }),
};
