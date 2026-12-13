import { createPostHandler } from "@/lib/handler";
import { contactSchema } from "@/server/schemas/contact.schema";
import { submitContact } from "@/server/services/contact.service";


export const POST = createPostHandler({
  name: "contact",
  schema: contactSchema,
  handle: async (data) => {
    const r = await submitContact(data);
    return { message: "Your message has been received.", data: { id: r.id }, status: r.duplicate ? 200 : 201 };
  },
});
