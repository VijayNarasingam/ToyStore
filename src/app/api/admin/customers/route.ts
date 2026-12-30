import { handleRouteError } from "@/lib/api";
import { requireOwner } from "@/lib/auth";
import { listCustomers } from "@/lib/admin";

export async function GET(request: Request) {
  try {
    await requireOwner(request);
    const customers = await listCustomers();
    return Response.json({ customers });
  } catch (error) {
    return handleRouteError(error);
  }
}
