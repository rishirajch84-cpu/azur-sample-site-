import { createPostHandler } from "@/lib/handler";
import { newsletterSchema } from "@/server/schemas/newsletter.schema";
import { subscribe } from "@/server/services/newsletter.service";


export const POST = createPostHandler({
  name: "newsletter",
  schema: newsletterSchema,
  handle: async (data) => {
    const r = await subscribe(data);
    return r.alreadySubscribed
      ? { message: "You are already subscribed.", data: { subscribed: true }, status: 200 }
      : { message: "Thank you for subscribing.", data: { subscribed: true }, status: 201 };
  },
});
