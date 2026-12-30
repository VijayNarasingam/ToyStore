import { createHash, randomBytes } from "node:crypto";
import bcrypt from "bcryptjs";
import { db, ensureSchema } from "./db";
import { ApiError } from "./api";

export const SESSION_COOKIE = "toybox_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const BCRYPT_ROUNDS = 10;

/** Valid bcrypt hash used to keep login timing similar when the email is unknown. */
const DUMMY_HASH =
  "$2b$10$VX5m/VDzXlRwpqFjNAenzOLQwxEBsPD4gX4s0fLL5vdD3Sji1DZFC";

export type UserRole = "customer" | "owner";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(
  password: string,
  passwordHash: string,
): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

/** Always runs one bcrypt compare, so unknown emails take about the same time. */
export async function verifyLogin(
  password: string,
  passwordHash: string | null,
): Promise<boolean> {
  if (!passwordHash) {
    await bcrypt.compare(password, DUMMY_HASH);
    return false;
  }
  return bcrypt.compare(password, passwordHash);
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(
  userId: string,
): Promise<{ token: string; expiresAt: Date }> {
  await ensureSchema();
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000);
  await db().query(
    "INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)",
    [hashToken(token), userId, expiresAt.toISOString()],
  );
  return { token, expiresAt };
}

export async function findSessionUser(
  token: string | undefined | null,
): Promise<SessionUser | null> {
  if (!token) {
    return null;
  }
  await ensureSchema();
  const rows = (await db().query(
    `SELECT u.id, u.name, u.email, u.role
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > now()`,
    [hashToken(token)],
  )) as UserRow[];
  const row = rows[0];
  return row
    ? { id: row.id, name: row.name, email: row.email, role: row.role }
    : null;
}

export async function deleteSession(token: string | undefined | null): Promise<void> {
  if (!token) {
    return;
  }
  await ensureSchema();
  await db().query("DELETE FROM sessions WHERE token_hash = $1", [
    hashToken(token),
  ]);
}

export function readSessionToken(request: Request): string | null {
  const header = request.headers.get("cookie");
  if (!header) {
    return null;
  }
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === SESSION_COOKIE) {
      return decodeURIComponent(rest.join("=")) || null;
    }
  }
  return null;
}

/** Reads the user from the session cookie only. */
export async function getSessionUser(request: Request): Promise<SessionUser | null> {
  return findSessionUser(readSessionToken(request));
}

export async function requireUser(request: Request): Promise<SessionUser> {
  const user = await getSessionUser(request);
  if (!user) {
    throw new ApiError(401, "Please log in to continue.");
  }
  return user;
}

/** Admin APIs call this. Customers get 403, guests get 401. */
export async function requireOwner(request: Request): Promise<SessionUser> {
  const user = await requireUser(request);
  if (user.role !== "owner") {
    throw new ApiError(403, "You do not have permission to use the admin area.");
  }
  return user;
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  path: "/",
};

export function sessionCookie(token: string): string {
  const maxAge = SESSION_TTL_SECONDS;
  return `${SESSION_COOKIE}=${token}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

export function clearedSessionCookie(): string {
  return `${SESSION_COOKIE}=; Max-Age=0; Path=/; HttpOnly; Secure; SameSite=Lax`;
}
