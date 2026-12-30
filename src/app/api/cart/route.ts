import { ApiError, clientIp, handleRouteError, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { clearCart, getCart, replaceCart } from "@/lib/store-data";
import { cartSchema, firstZodMessage } from "@/lib/validation";

async function writeLimits(userId: string, request: Request) {
  await enforceRateLimits([
    { key: rateLimitKey("write:user", userId), ...RATE_LIMITS.writeUser },
    { key: rateLimitKey("write:ip", clientIp(request)), ...RATE_LIMITS.writeIp },
  ]);
}

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const items = await getCart(user.id);
    return Response.json({ items });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    // The owner comes from the session cookie. Any user id in the body is ignored.
    const user = await requireUser(request);
    if (user.role === "owner") {
      throw new ApiError(403, "Owner accounts cannot add items to the cart.");
    }
    await writeLimits(user.id, request);

    const body = await readJson(request);
    const parsed = cartSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const items = await replaceCart(user.id, parsed.data.items);
    return Response.json({ items });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await requireUser(request);
    if (user.role === "owner") {
      throw new ApiError(403, "Owner accounts cannot clear the cart.");
    }
    await writeLimits(user.id, request);
    await clearCart(user.id);
    return Response.json({ items: [] });
  } catch (error) {
    return handleRouteError(error);
  }
}
