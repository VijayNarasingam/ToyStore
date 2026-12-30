import { clientIp, handleRouteError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { cancelOrderByCustomer } from "@/lib/store-data";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const user = await requireUser(request);
    await enforceRateLimits([
      { key: rateLimitKey("write:user", user.id), ...RATE_LIMITS.writeUser },
      { key: rateLimitKey("write:ip", clientIp(request)), ...RATE_LIMITS.writeIp },
    ]);
    const { id } = await context.params;
    const order = await cancelOrderByCustomer(user.id, id);
    return Response.json({ order });
  } catch (error) {
    return handleRouteError(error);
  }
}
