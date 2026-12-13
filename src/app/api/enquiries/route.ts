import { createPostHandler } from "@/lib/handler";
import { enquirySchema } from "@/server/schemas/enquiry.schema";
import { submitEnquiry } from "@/server/services/enquiry.service";


export const POST = createPostHandler({
  name: "enquiries",
  schema: enquirySchema,
  handle: async (data) => {
    const r = await submitEnquiry(data);
    return { message: "Your enquiry has been received.", data: { id: r.id, status: r.status }, status: r.duplicate ? 200 : 201 };
  },
});
