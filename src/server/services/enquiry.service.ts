import "server-only";
import { confirmToCustomer, notifyBusiness } from "@/lib/email";
import { logger } from "@/lib/logger";
import { getVehicleBySlug } from "@/data/vehicles";
import { AppError } from "@/lib/api-response";
import { enquiryRepository } from "../repositories/enquiry.repository";
import type { EnquiryInput } from "../schemas/enquiry.schema";

export async function submitEnquiry(input: EnquiryInput) {
  const vehicle = getVehicleBySlug(input.vehicleSlug);
  if (!vehicle) throw new AppError("VALIDATION_ERROR", 422, "Please check your submitted information.", [{ field: "vehicleSlug", message: "Unknown vehicle" }]);

  const dup = await enquiryRepository.findRecentDuplicate(input.email, input.vehicleSlug, input.enquiryType);
  if (dup) return { id: dup.id, status: dup.status, duplicate: true };

  const record = await enquiryRepository.create(input);

  const [biz, cust] = await Promise.all([
    notifyBusiness({
      subject: `Vehicle enquiry — ${vehicle.name}`,
      fields: { Vehicle: vehicle.name, Type: input.enquiryType, Name: input.name, Email: input.email, Phone: input.phone, Message: input.message },
      replyTo: input.email,
    }),
    confirmToCustomer({
      to: input.email,
      name: input.name,
      subject: `Your ${vehicle.name} enquiry — AURA`,
      body: `Thank you for your interest in ${vehicle.name}. We have received your enquiry and a member of our team will be in touch.`,
    }),
  ]);
  logger.info("enquiry.created", { id: record.id, business: biz.status, customer: cust.status });
  return { id: record.id, status: record.status, duplicate: false };
}
