import "server-only";
import { confirmToCustomer, notifyBusiness } from "@/lib/email";
import { logger } from "@/lib/logger";
import { getVehicleBySlug } from "@/data/vehicles";
import { AppError } from "@/lib/api-response";
import { testDriveRepository } from "../repositories/test-drive.repository";
import type { TestDriveInput } from "../schemas/test-drive.schema";

// There is no scheduling system: requests are always PENDING, never "confirmed".
export async function submitTestDrive(input: TestDriveInput) {
  const vehicle = getVehicleBySlug(input.vehicleSlug);
  if (!vehicle) throw new AppError("VALIDATION_ERROR", 422, "Please check your submitted information.", [{ field: "vehicleSlug", message: "Unknown vehicle" }]);

  const dup = await testDriveRepository.findDuplicate(input.email, input.vehicleSlug, input.preferredDate);
  if (dup) return { id: dup.id, status: dup.status, duplicate: true };

  const record = await testDriveRepository.create(input);

  const [biz, cust] = await Promise.all([
    notifyBusiness({
      subject: `Test drive request — ${vehicle.name}`,
      fields: {
        Vehicle: vehicle.name,
        Name: input.name,
        Email: input.email,
        Phone: input.phone,
        "Preferred date": input.preferredDate,
        "Preferred time": input.preferredTime,
        Location: input.location,
      },
      replyTo: input.email,
    }),
    confirmToCustomer({
      to: input.email,
      name: input.name,
      subject: `Test drive request received — ${vehicle.name}`,
      body: `We have received your request for ${input.preferredDate}. This is not a confirmed booking — our team will contact you to arrange a time.`,
    }),
  ]);
  logger.info("testdrive.created", { id: record.id, business: biz.status, customer: cust.status });
  return { id: record.id, status: record.status, duplicate: false };
}
