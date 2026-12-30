import {
  ApiError,
  clientIp,
  handleRouteError,
  readJson,
} from "@/lib/api";
import { requireOwner } from "@/lib/auth";
import { listStock, updateProductStock } from "@/lib/admin";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { adminStockSchema, firstZodMessage } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    await requireOwner(request);
    const items = await listStock();
    return Response.json({ items });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request) {
  try {
    const owner = await requireOwner(request);
    await enforceRateLimits([
      { key: rateLimitKey("write:user", owner.id), ...RATE_LIMITS.writeUser },
      { key: rateLimitKey("write:ip", clientIp(request)), ...RATE_LIMITS.writeIp },
    ]);

    const body = await readJson(request);
    const parsed = adminStockSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const result = await updateProductStock(
      owner,
      parsed.data.productId,
      parsed.data.stock,
    );
    return Response.json(result);
  } catch (error) {
    return handleRouteError(error);
  }
}
