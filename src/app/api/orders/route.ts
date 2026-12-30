import { ApiError, clientIp, handleRouteError, readJson } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import {
  normalizeIndianPhone,
  validateCheckoutForm,
  firstInvalidFormField,
} from "@/lib/checkout";
import { createOrder, getOrders } from "@/lib/store-data";
import { firstZodMessage, orderSchema } from "@/lib/validation";

export async function GET(request: Request) {
  try {
    const user = await requireUser(request);
    const orders = await getOrders(user.id);
    return Response.json({ orders });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser(request);
    if (user.role === "owner") {
      throw new ApiError(403, "Owner accounts cannot place orders.");
    }
    await enforceRateLimits([
      { key: rateLimitKey("write:user", user.id), ...RATE_LIMITS.writeUser },
      { key: rateLimitKey("write:ip", clientIp(request)), ...RATE_LIMITS.writeIp },
    ]);

    const body = await readJson(request);
    const parsed = orderSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const values = {
      ...parsed.data,
      paymentMethod: parsed.data.paymentMethod,
    };
    const errors = validateCheckoutForm(values);
    const firstInvalid = firstInvalidFormField(errors);
    if (firstInvalid) {
      throw new ApiError(400, errors[firstInvalid] ?? "Check the form and try again.");
    }

    const phone = normalizeIndianPhone(parsed.data.phone);
    if (!phone) {
      throw new ApiError(400, "Enter a 10-digit mobile number.");
    }

    const order = await createOrder(user.id, {
      name: parsed.data.name,
      phone,
      address: parsed.data.address,
      city: parsed.data.city,
      state: parsed.data.state,
      pincode: parsed.data.pincode,
      paymentMethod: parsed.data.paymentMethod,
    });

    return Response.json({ order }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
