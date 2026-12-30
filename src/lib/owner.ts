import bcrypt from "bcryptjs";
import { db, ensureSchema } from "./db";
import { hashPassword } from "./auth";

interface OwnerGlobals {
  __toyboxOwnerSeed?: Promise<void>;
}

const globals = globalThis as unknown as OwnerGlobals;

/**
 * Creates or updates the single owner account from OWNER_EMAIL and
 * OWNER_PASSWORD. Called on login, so the owner can always sign in after the
 * env vars are set. Values are never logged and never sent to the client.
 */
export async function ensureOwnerAccount(): Promise<void> {
  if (!globals.__toyboxOwnerSeed) {
    globals.__toyboxOwnerSeed = (async () => {
      await ensureSchema();
      const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
      const password = process.env.OWNER_PASSWORD;
      if (!email || !password) {
        return;
      }

      const rows = (await db().query(
        "SELECT id, role, password_hash FROM users WHERE email = $1",
        [email],
      )) as { id: string; role: string; password_hash: string }[];

      const existing = rows[0];
      if (!existing) {
        const passwordHash = await hashPassword(password);
        await db().query(
          `INSERT INTO users (name, email, password_hash, role)
           VALUES ('ToyBox Owner', $1, $2, 'owner')
           ON CONFLICT (email) DO NOTHING`,
          [email, passwordHash],
        );
        return;
      }

      const samePassword = await bcrypt.compare(password, existing.password_hash);
      if (existing.role !== "owner" || !samePassword) {
        const passwordHash = samePassword
          ? existing.password_hash
          : await hashPassword(password);
        await db().query(
          "UPDATE users SET role = 'owner', password_hash = $2 WHERE id = $1",
          [existing.id, passwordHash],
        );
      }
    })().catch((error) => {
      globals.__toyboxOwnerSeed = undefined;
      throw error;
    });
  }
  return globals.__toyboxOwnerSeed;
}
