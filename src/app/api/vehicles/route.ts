import { ok } from "@/lib/api-response";
import { getVehicles } from "@/data/vehicles";


export async function GET() {
  return ok(getVehicles(), "Vehicles retrieved.", 200, { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" });
}
