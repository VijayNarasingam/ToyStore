import { handleRouteError } from "@/lib/api";
import { requireOwner } from "@/lib/auth";
import { listAuditLog } from "@/lib/admin";

export async function GET(request: Request) {
  try {
    await requireOwner(request);
    const entries = await listAuditLog(100);
    return Response.json({ entries });
  } catch (error) {
    return handleRouteError(error);
  }
}
