import { createHash } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as login } from "@/app/api/auth/login/route";
import { GET as me } from "@/app/api/auth/me/route";
import { POST as forgotPassword } from "@/app/api/auth/forgot-password/route";
import { POST as resetPassword } from "@/app/api/auth/reset-password/route";
import { db } from "./db";
import { RESET_TOKEN_TTL_MINUTES } from "./password-reset";
import {
  callRoute,
  cleanupTestUsers,
  uniqueEmail,
  uniqueIp,
} from "./test-utils";

afterAll(async () => {
  await cleanupTestUsers();
});

async function createUser(label: string) {
  const email = uniqueEmail(label);
  const result = await callRoute(signup, "/api/auth/signup", {
    method: "POST",
    body: { name: `Test ${label}`, email, password: "password123" },
    ip: uniqueIp(),
  });
  expect(result.status).toBe(201);
  return {
    email,
    cookie: result.cookie!,
    id: (result.body as { user: { id: string } }).user.id,
  };
}

async function requestReset(email: string) {
  const result = await callRoute(forgotPassword, "/api/auth/forgot-password", {
    method: "POST",
    body: { email },
    ip: uniqueIp(),
  });
  expect(result.status).toBe(200);
  return result.body as {
    ok: boolean;
    message: string;
    devResetUrl?: string;
    expiresAt?: string;
  };
}

function tokenFromUrl(url: string): string {
  return new URL(url, "http://localhost").searchParams.get("token") ?? "";
}

describe("forgot password", () => {
  it("stores only a hashed token with a 30 minute expiry", async () => {
    expect(RESET_TOKEN_TTL_MINUTES).toBe(30);
    const user = await createUser("reset-hash");
    const body = await requestReset(user.email);

    expect(body.devResetUrl).toBeTruthy();
    const token = tokenFromUrl(body.devResetUrl!);
    expect(token.length).toBeGreaterThan(20);

    const rows = (await db().query(
      "SELECT token_hash, expires_at, used_at FROM password_reset_tokens WHERE user_id = $1",
      [user.id],
    )) as { token_hash: string; expires_at: string; used_at: string | null }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].token_hash).not.toBe(token);
    expect(rows[0].token_hash).toBe(
      createHash("sha256").update(token).digest("hex"),
    );
    expect(rows[0].used_at).toBeNull();
    const minutes =
      (new Date(rows[0].expires_at).getTime() - Date.now()) / 60000;
    expect(minutes).toBeGreaterThan(28);
    expect(minutes).toBeLessThanOrEqual(30.5);
  });

  it("gives the same message and no link for an unknown email", async () => {
    const known = await createUser("reset-known");
    const knownBody = await requestReset(known.email);
    const unknownBody = await requestReset(uniqueEmail("reset-unknown"));

    expect(unknownBody.message).toBe(knownBody.message);
    expect(unknownBody.devResetUrl).toBeUndefined();
  });

  it("resets the password once, ends old sessions and blocks reuse", async () => {
    const user = await createUser("reset-once");
    const body = await requestReset(user.email);
    const token = tokenFromUrl(body.devResetUrl!);

    const weak = await callRoute(resetPassword, "/api/auth/reset-password", {
      method: "POST",
      body: { token, password: "short" },
      ip: uniqueIp(),
    });
    expect(weak.status).toBe(400);

    const reset = await callRoute(resetPassword, "/api/auth/reset-password", {
      method: "POST",
      body: { token, password: "newpassword456" },
      ip: uniqueIp(),
    });
    expect(reset.status).toBe(200);

    // Old sessions are gone.
    const oldSession = await callRoute(me, "/api/auth/me", { cookie: user.cookie });
    expect(oldSession.status).toBe(401);

    // The old password no longer works, the new one does.
    const oldLogin = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email: user.email, password: "password123" },
      ip: uniqueIp(),
    });
    expect(oldLogin.status).toBe(401);

    const newLogin = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email: user.email, password: "newpassword456" },
      ip: uniqueIp(),
    });
    expect(newLogin.status).toBe(200);

    // The same token cannot be used again.
    const reuse = await callRoute(resetPassword, "/api/auth/reset-password", {
      method: "POST",
      body: { token, password: "anotherpassword789" },
      ip: uniqueIp(),
    });
    expect(reuse.status).toBe(400);
  });

  it("rejects an expired token", async () => {
    const user = await createUser("reset-expired");
    const body = await requestReset(user.email);
    const token = tokenFromUrl(body.devResetUrl!);

    await db().query(
      "UPDATE password_reset_tokens SET expires_at = now() - interval '1 minute' WHERE user_id = $1",
      [user.id],
    );

    const expired = await callRoute(resetPassword, "/api/auth/reset-password", {
      method: "POST",
      body: { token, password: "newpassword456" },
      ip: uniqueIp(),
    });
    expect(expired.status).toBe(400);
    expect((expired.body as { error: string }).error).toContain("expired");
  });
});
