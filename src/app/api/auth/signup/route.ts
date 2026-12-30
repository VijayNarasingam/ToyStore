import { ApiError, readJson, handleRouteError, clientIp } from "@/lib/api";
import {
  createSession,
  hashPassword,
  sessionCookie,
} from "@/lib/auth";
import { db, ensureSchema } from "@/lib/db";
import { enforceRateLimits, rateLimitKey, RATE_LIMITS } from "@/lib/rate-limit";
import { firstZodMessage, signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    await ensureSchema();
    const ip = clientIp(request);
    await enforceRateLimits([
      { key: rateLimitKey("signup:ip", ip), ...RATE_LIMITS.signupIp },
    ]);

    const body = await readJson(request);
    const parsed = signupSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const { name, email, password } = parsed.data;
    const existing = (await db().query(
      "SELECT id FROM users WHERE email = $1",
      [email],
    )) as { id: string }[];
    if (existing.length > 0) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    const passwordHash = await hashPassword(password);
    const rows = (await db().query(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, email`,
      [name, email, passwordHash],
    )) as { id: string; name: string; email: string }[];

    const user = rows[0];
    const { token } = await createSession(user.id);

    return Response.json(
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: "customer",
        },
        cart: [],
        wishlist: [],
      },
      { status: 201, headers: { "Set-Cookie": sessionCookie(token) } },
    );
  } catch (error) {
    return handleRouteError(error);
  }
}
