import { NextRequest } from "next/server";
import { fail, ok } from "@/lib/api-response";
import { getVehicleBySlug } from "@/data/vehicles";


export async function GET(_req: NextRequest, ctx: { params: Promise<{ slug: string }> }) {
  const { slug } = await ctx.params;
  const vehicle = getVehicleBySlug(slug);
  if (!vehicle) return fail("NOT_FOUND", "Vehicle not found.", 404);
  return ok(vehicle, "Vehicle retrieved.", 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" });
}
