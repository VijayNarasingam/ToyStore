import { handleRouteError } from "@/lib/api";
import { getStockMap } from "@/lib/store-data";

/** Public stock counts for the product pages. No user data is included. */
export async function GET() {
  try {
    const stock = await getStockMap();
    return Response.json({ stock });
  } catch (error) {
    return handleRouteError(error);
  }
}
