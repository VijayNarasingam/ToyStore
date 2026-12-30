import { ApiError, clientIp, handleRouteError, readJson } from "@/lib/api";
import { resetPasswordWithToken } from "@/lib/password-reset";
import {
  enforceRateLimits,
  rateLimitKey,
  RATE_LIMITS,
} from "@/lib/rate-limit";
import { firstZodMessage, resetPasswordSchema } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    await enforceRateLimits([
      {
        key: rateLimitKey("reset:confirm:ip", ip),
        ...RATE_LIMITS.passwordResetConfirmIp,
      },
    ]);

    const body = await readJson(request);
    const parsed = resetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      throw new ApiError(400, firstZodMessage(parsed.error));
    }

    await resetPasswordWithToken(parsed.data.token, parsed.data.password);
    return Response.json({
      ok: true,
      message: "Your password is updated. You can log in with the new password.",
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
