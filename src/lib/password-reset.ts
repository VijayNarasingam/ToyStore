import { createHash, randomBytes } from "node:crypto";
import { db, ensureSchema } from "./db";
import { ApiError } from "./api";
import { hashPassword } from "./auth";

export const RESET_TOKEN_TTL_MINUTES = 30;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Creates a single-use reset token for the email when an account exists.
 * Only the SHA-256 hash is stored in Neon. Returns the raw token so the route
 * can show a dev-only link; production responses never include it.
 */
export async function createPasswordResetToken(
  email: string,
): Promise<{ token: string | null; expiresAt: Date | null }> {
  await ensureSchema();
  const rows = (await db().query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  )) as { id: string }[];
  const user = rows[0];
  if (!user) {
    return { token: null, expiresAt: null };
  }

  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(
    Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000,
  );
  const sql = db();
  // Drop old unused tokens for this user, then add the new one.
  await sql.query(
    "DELETE FROM password_reset_tokens WHERE user_id = $1 AND used_at IS NULL",
    [user.id],
  );
  await sql.query(
    `INSERT INTO password_reset_tokens (token_hash, user_id, expires_at)
     VALUES ($1, $2, $3)`,
    [hashToken(token), user.id, expiresAt.toISOString()],
  );
  return { token, expiresAt };
}

/**
 * Uses a reset token once: sets the new password, marks the token used and
 * ends every existing session for that user.
 */
export async function resetPasswordWithToken(
  token: string,
  newPassword: string,
): Promise<void> {
  await ensureSchema();
  const passwordHash = await hashPassword(newPassword);
  const rows = (await db().query(
    `WITH tok AS (
       UPDATE password_reset_tokens
       SET used_at = now()
       WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()
       RETURNING user_id
     ),
     upd AS (
       UPDATE users SET password_hash = $2
       WHERE id = (SELECT user_id FROM tok)
       RETURNING id
     ),
     del AS (
       DELETE FROM sessions WHERE user_id = (SELECT user_id FROM tok)
     )
     SELECT (SELECT count(*) FROM tok)::int AS updated`,
    [hashToken(token), passwordHash],
  )) as { updated: number }[];

  if ((rows[0]?.updated ?? 0) === 0) {
    throw new ApiError(
      400,
      "This reset link is invalid, used or expired. Request a new one.",
    );
  }
}
