import { handleRouteError } from "@/lib/api";
import { requireOwner } from "@/lib/auth";
import { getDashboardStats, listAuditLog } from "@/lib/admin";

export async function GET(request: Request) {
  try {
    await requireOwner(request);
    const [stats, audit] = await Promise.all([
      getDashboardStats(),
      listAuditLog(10),
    ]);
    return Response.json({ stats, audit });
  } catch (error) {
    return handleRouteError(error);
  }
}
