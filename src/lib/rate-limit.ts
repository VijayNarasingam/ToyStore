import { db, ensureSchema } from "./db";
import { ApiError } from "./api";

/**
 * Rate limits (Postgres-backed, single table `rate_limits`, fixed window).
 *
 * - Login, per email:    8 attempts  / 15 minutes (failed attempts count;
 *                        a successful login resets this key).
 * - Login, per IP:      20 attempts  / 15 minutes (all attempts count).
 * - Signup, per IP:      5 attempts  /  1 hour.
 * - Writes (cart, wishlist, orders), per user: 60 requests / 1 minute.
 * - Writes (cart, wishlist, orders), per IP:  120 requests / 1 minute.
 * - Forgot password, per email: 5 requests / 15 minutes.
 * - Forgot password, per IP:   10 requests / 15 minutes.
 * - Reset password,  per IP:   10 requests / 15 minutes.
 *
 * Over the limit returns HTTP 429 with `{ error }` and a `Retry-After`
 * header (seconds).
 */
export const RATE_LIMITS = {
  loginEmail: { limit: 8, windowSeconds: 15 * 60 },
  loginIp: { limit: 20, windowSeconds: 15 * 60 },
  signupIp: { limit: 5, windowSeconds: 60 * 60 },
  writeUser: { limit: 60, windowSeconds: 60 },
  writeIp: { limit: 120, windowSeconds: 60 },
  passwordResetEmail: { limit: 5, windowSeconds: 15 * 60 },
  passwordResetIp: { limit: 10, windowSeconds: 15 * 60 },
  passwordResetConfirmIp: { limit: 10, windowSeconds: 15 * 60 },
} as const;

export interface RateLimitRule {
  key: string;
  limit: number;
  windowSeconds: number;
}

export function rateLimitKey(scope: string, id: string): string {
  return `${scope}:${id.toLowerCase()}`;
}

interface RateLimitRow {
  count: number;
  retry_after: number;
}

export async function consumeRateLimit(
  rule: RateLimitRule,
): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  await ensureSchema();
  const sql = db();
  const rows = (await sql.query(
    `INSERT INTO rate_limits (key, count, reset_at)
     VALUES ($1, 1, now() + ($2 * interval '1 second'))
     ON CONFLICT (key) DO UPDATE SET
       count = CASE
         WHEN rate_limits.reset_at <= now() THEN 1
         ELSE rate_limits.count + 1
       END,
       reset_at = CASE
         WHEN rate_limits.reset_at <= now() THEN now() + ($2 * interval '1 second')
         ELSE rate_limits.reset_at
       END
     RETURNING count,
       GREATEST(1, CEIL(EXTRACT(EPOCH FROM (reset_at - now()))))::int AS retry_after`,
    [rule.key, rule.windowSeconds],
  )) as RateLimitRow[];

  // Occasional cleanup of old windows, so the table stays small.
  if (Math.random() < 0.01) {
    void sql
      .query("DELETE FROM rate_limits WHERE reset_at < now() - interval '1 day'")
      .catch(() => undefined);
  }

  const row = rows[0];
  if (!row) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  return {
    allowed: row.count <= rule.limit,
    retryAfterSeconds: row.retry_after,
  };
}

/** Checks each rule in order and throws a 429 ApiError when one is exceeded. */
export async function enforceRateLimits(rules: RateLimitRule[]): Promise<void> {
  for (const rule of rules) {
    const result = await consumeRateLimit(rule);
    if (!result.allowed) {
      const minutes = Math.max(1, Math.ceil(result.retryAfterSeconds / 60));
      const wait =
        result.retryAfterSeconds >= 120
          ? `${minutes} minutes`
          : `${result.retryAfterSeconds} seconds`;
      throw new ApiError(
        429,
        `Too many requests. Please try again in ${wait}.`,
        result.retryAfterSeconds,
      );
    }
  }
}

export async function resetRateLimit(key: string): Promise<void> {
  await ensureSchema();
  await db().query("DELETE FROM rate_limits WHERE key = $1", [key]);
}
