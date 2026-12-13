import { createPostHandler } from "@/lib/handler";
import { testDriveSchema } from "@/server/schemas/test-drive.schema";
import { submitTestDrive } from "@/server/services/test-drive.service";


export const POST = createPostHandler({
  name: "test-drive",
  schema: testDriveSchema,
  handle: async (data) => {
    const r = await submitTestDrive(data);
    return {
      message: "Your test drive request has been received. It is pending — we will contact you to arrange a time.",
      data: { id: r.id, status: r.status },
      status: r.duplicate ? 200 : 201,
    };
  },
});
