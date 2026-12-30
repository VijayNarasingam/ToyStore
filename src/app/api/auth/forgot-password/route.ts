import { ApiError, clientIp, handleRouteError, readJson } from "@/lib/api";
import { createPasswordResetToken } from "@/lib/password-reset";
import {
  enforceRateLimits,
  rateLimitKey,
  RATE_LIMITS,
} from "@/lib/rate-limit";
import { firstZodMessage, forgotPasswordSchema } from "@/lib/validation";

const GENERIC_MESSAGE =
  "If an account exists for that email, a reset link has been created.";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    await enforceRateLimits([
      { key: rateLimitKey("reset:ip", ip), ...RATE_LIMITS.passwordResetIp },
    ]);

    const body = await readJson(request);
    const parsed = forgotPasswordSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    const { email } = parsed.data;
    await enforceRateLimits([
      {
        key: rateLimitKey("reset:email", email),
        ...RATE_LIMITS.passwordResetEmail,
      },
    ]);

    const { token, expiresAt } = await createPasswordResetToken(email);

    // There is no email service yet. In development and test only, the link
    // is returned so it can be shown on screen. Production responses never
    // include the token and it is never logged.
    const isDev = process.env.NODE_ENV !== "production";
    return Response.json({
      ok: true,
      message: GENERIC_MESSAGE,
      ...(isDev && token
        ? {
            devResetUrl: `/reset-password?token=${token}`,
            devNote:
              "Email is not set up yet. In production this link must be sent by email.",
            expiresAt: expiresAt?.toISOString() ?? null,
          }
        : {}),
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
