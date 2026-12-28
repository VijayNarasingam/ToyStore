import { createHash } from "node:crypto";
import { afterAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as logout } from "@/app/api/auth/logout/route";
import { GET as me } from "@/app/api/auth/me/route";
import { db, ensureSchema } from "./db";
import { hashPassword, verifyLogin, verifyPassword } from "./auth";
import { safeNextPath } from "./redirect";
import {
  callRoute,
  cleanupTestUsers,
  uniqueEmail,
  uniqueIp,
} from "./test-utils";

afterAll(async () => {
  await cleanupTestUsers();
});

describe("password hashing", () => {
  it("hashes with bcrypt and verifies the right password only", async () => {
    const hash = await hashPassword("correct horse battery");
    expect(hash).not.toContain("correct horse battery");
    expect(hash.startsWith("$2")).toBe(true);
    expect(await verifyPassword("correct horse battery", hash)).toBe(true);
    expect(await verifyPassword("wrong password", hash)).toBe(false);
  });

  it("handles a missing account with a dummy compare", async () => {
    expect(await verifyLogin("anything", null)).toBe(false);
  });
});

describe("auth flow", () => {
  it("signs up, sets a safe session cookie, logs out and logs back in", async () => {
    await ensureSchema();
    const email = uniqueEmail("flow");
    const password = "password123";

    const signupResult = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Test Flow", email, password },
      ip: uniqueIp(),
    });
    expect(signupResult.status).toBe(201);
    expect(signupResult.cookie).toMatch(/^toybox_session=/);
    expect(signupResult.setCookie).toContain("HttpOnly");
    expect(signupResult.setCookie).toContain("Secure");
    expect(signupResult.setCookie).toContain("SameSite=Lax");

    const signupBody = signupResult.body as {
      user: { id: string; email: string };
      cart: unknown[];
      wishlist: unknown[];
    };
    expect(signupBody.user.email).toBe(email);
    expect(signupBody.cart).toEqual([]);
    expect(signupBody.wishlist).toEqual([]);

    // The database stores only a hash of the session token.
    const token = signupResult.cookie!.split("=")[1];
    const rows = (await db().query(
      "SELECT token_hash FROM sessions WHERE user_id = $1",
      [signupBody.user.id],
    )) as { token_hash: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].token_hash).not.toBe(token);
    expect(rows[0].token_hash).toBe(
      createHash("sha256").update(token).digest("hex"),
    );

    // The me route reads the user from the cookie.
    const meResult = await callRoute(me, "/api/auth/me", {
      cookie: signupResult.cookie,
    });
    expect(meResult.status).toBe(200);
    expect((meResult.body as { user: { email: string } }).user.email).toBe(email);

    // Duplicate email is rejected.
    const duplicate = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Copy Cat", email, password },
      ip: uniqueIp(),
    });
    expect(duplicate.status).toBe(409);

    // Wrong password gives a generic error.
    const wrong = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email, password: "not-the-password" },
      ip: uniqueIp(),
    });
    expect(wrong.status).toBe(401);
    expect((wrong.body as { error: string }).error).toBe(
      "Invalid email or password.",
    );

    // Unknown email gives the same generic error.
    const unknown = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email: uniqueEmail("ghost"), password },
      ip: uniqueIp(),
    });
    expect(unknown.status).toBe(401);
    expect((unknown.body as { error: string }).error).toBe(
      "Invalid email or password.",
    );

    // Logout deletes the session row and clears the cookie.
    const logoutResult = await callRoute(logout, "/api/auth/logout", {
      method: "POST",
      cookie: signupResult.cookie,
    });
    expect(logoutResult.status).toBe(200);
    expect(logoutResult.setCookie).toContain("Max-Age=0");

    const afterLogout = await callRoute(me, "/api/auth/me", {
      cookie: signupResult.cookie,
    });
    expect(afterLogout.status).toBe(401);

    // Login creates a fresh working session.
    const loginResult = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email, password },
      ip: uniqueIp(),
    });
    expect(loginResult.status).toBe(200);
    expect(loginResult.cookie).toMatch(/^toybox_session=/);

    const meAgain = await callRoute(me, "/api/auth/me", {
      cookie: loginResult.cookie,
    });
    expect(meAgain.status).toBe(200);
  });

  it("validates signup input", async () => {
    const weak = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Test Weak", email: uniqueEmail("weak"), password: "short" },
      ip: uniqueIp(),
    });
    expect(weak.status).toBe(400);
    expect((weak.body as { error: string }).error).toContain("8 characters");

    const badEmail = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Test Bad", email: "not-an-email", password: "password123" },
      ip: uniqueIp(),
    });
    expect(badEmail.status).toBe(400);
  });

  it("rejects unauthenticated me requests", async () => {
    const result = await callRoute(me, "/api/auth/me");
    expect(result.status).toBe(401);
  });
});

describe("safeNextPath", () => {
  it("allows only local paths", () => {
    expect(safeNextPath("/checkout")).toBe("/checkout");
    expect(safeNextPath("/account?tab=orders")).toBe("/account?tab=orders");
    expect(safeNextPath("https://evil.example")).toBe("/");
    expect(safeNextPath("//evil.example")).toBe("/");
    expect(safeNextPath("\\\\evil.example")).toBe("/");
    expect(safeNextPath(null)).toBe("/");
  });
});
