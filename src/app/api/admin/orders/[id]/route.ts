import {
  ApiError,
  clientIp,
  handleRouteError,
  readJson,
} from "@/lib/api";
import { requireOwner } from "@/lib/auth";
import {
  acceptOrder,
  rejectOrder,
  setOrderStatus,
  setTrackingNumber,
} from "@/lib/admin";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { getAdminOrder } from "@/lib/store-data";
import { adminOrderActionSchema, firstZodMessage } from "@/lib/validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  try {
    await requireOwner(request);
    const { id } = await context.params;
    const order = await getAdminOrder(id);
    if (!order) {
      throw new ApiError(404, "Order not found.");
    }
    return Response.json({ order });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const owner = await requireOwner(request);
    await enforceRateLimits([
      { key: rateLimitKey("write:user", owner.id), ...RATE_LIMITS.writeUser },
      { key: rateLimitKey("write:ip", clientIp(request)), ...RATE_LIMITS.writeIp },
    ]);
    const { id } = await context.params;

    const body = await readJson(request);
    const parsed = adminOrderActionSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const action = parsed.data;
    let result;
    if (action.action === "accept") {
      result = await acceptOrder(owner, id);
    } else if (action.action === "reject") {
      result = await rejectOrder(owner, id, action.reason);
    } else if (action.action === "tracking") {
      result = await setTrackingNumber(owner, id, action.trackingNumber);
    } else {
      result = await setOrderStatus(owner, id, action.status, action.note);
    }
    return Response.json({ order: result.order });
  } catch (error) {
    return handleRouteError(error);
  }
}
