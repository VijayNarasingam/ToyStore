import { ApiError, clientIp, handleRouteError, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { getWishlist, replaceWishlist } from "@/lib/store-data";
import { firstZodMessage, wishlistSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const productIds = await getWishlist(user.id);
    return Response.json({ productIds });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    // The owner comes from the session cookie. Any user id in the body is ignored.
    const user = await requireUser(request);
    await enforceRateLimits([
      { key: rateLimitKey("write:user", user.id), ...RATE_LIMITS.writeUser },
      { key: rateLimitKey("write:ip", clientIp(request)), ...RATE_LIMITS.writeIp },
    ]);

    const body = await readJson(request);
    const parsed = wishlistSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const productIds = await replaceWishlist(user.id, parsed.data.productIds);
    return Response.json({ productIds });
  } catch (error) {
    return handleRouteError(error);
  }
}
