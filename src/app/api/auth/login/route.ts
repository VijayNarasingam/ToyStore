import { ApiError, readJson, handleRouteError, clientIp } from "@/lib/api";
import { createSession, sessionCookie, verifyLogin } from "@/lib/auth";
import { db, ensureSchema } from "@/lib/db";
import { ensureOwnerAccount } from "@/lib/owner";
import {
  enforceRateLimits,
  rateLimitKey,
  resetRateLimit,
  RATE_LIMITS,
} from "@/lib/rate-limit";
import { getCart, getWishlist } from "@/lib/store-data";
import { firstZodMessage, loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await ensureSchema();
    await ensureOwnerAccount();
    const ip = clientIp(request);
    await enforceRateLimits([
      { key: rateLimitKey("login:ip", ip), ...RATE_LIMITS.loginIp },
    ]);

    const body = await readJson(request);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const { email, password } = parsed.data;
    const emailKey = rateLimitKey("login:email", email);
    await enforceRateLimits([{ key: emailKey, ...RATE_LIMITS.loginEmail }]);

    const rows = (await db().query(
      "SELECT id, name, email, role, password_hash FROM users WHERE email = $1",
      [email],
    )) as {
      id: string;
      name: string;
      email: string;
      role: string;
      password_hash: string;
    }[];

    const row = rows[0];
    const valid = await verifyLogin(password, row?.password_hash ?? null);
    if (!row || !valid) {
      throw new ApiError(401, "Invalid email or password.");
    }

    // Failed attempts count toward the email limit; a success resets it.
    await resetRateLimit(emailKey);

    const { token } = await createSession(row.id);
    const [cart, wishlist] = await Promise.all([
      getCart(row.id),
      getWishlist(row.id),
    ]);

    return Response.json(
      {
        user: { id: row.id, name: row.name, email: row.email, role: row.role },
        cart,
        wishlist,
      },
      { headers: { "Set-Cookie": sessionCookie(token) } },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
