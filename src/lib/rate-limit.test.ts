import { afterAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as login } from "@/app/api/auth/login/route";
import { PUT as putCart } from "@/app/api/cart/route";
import { PUT as putWishlist } from "@/app/api/wishlist/route";
import { RATE_LIMITS, consumeRateLimit, rateLimitKey } from "./rate-limit";
import {
  callRoute,
  cleanupTestUsers,
  uniqueEmail,
  uniqueIp,
} from "./test-utils";

afterAll(async () => {
  await cleanupTestUsers();
});

describe("rate limit core", () => {
  it("allows up to the limit and then blocks within the window", async () => {
    const key = rateLimitKey("test:core", uniqueEmail("core"));

    expect((await consumeRateLimit({ key, limit: 2, windowSeconds: 60 })).allowed).toBe(true);
    expect((await consumeRateLimit({ key, limit: 2, windowSeconds: 60 })).allowed).toBe(true);

    const blocked = await consumeRateLimit({ key, limit: 2, windowSeconds: 60 });
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });
});

describe("login rate limits", () => {
  it("blocks an email after 8 attempts in the window", async () => {
    const email = uniqueEmail("login-email");
    const limit = RATE_LIMITS.loginEmail.limit;

    for (let i = 0; i < limit; i += 1) {
      const attempt = await callRoute(login, "/api/auth/login", {
        method: "POST",
        body: { email, password: "wrong-password" },
        ip: uniqueIp(),
      });
      expect(attempt.status).toBe(401);
    }

    const blocked = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email, password: "wrong-password" },
      ip: uniqueIp(),
    });
    expect(blocked.status).toBe(429);
    expect((blocked.body as { error: string }).error).toContain("Too many requests");
    expect(Number(blocked.headers.get("retry-after"))).toBeGreaterThan(0);
  });

  it("blocks an IP after 20 login attempts in the window", async () => {
    const ip = uniqueIp();
    const limit = RATE_LIMITS.loginIp.limit;

    for (let i = 0; i < limit; i += 1) {
      const attempt = await callRoute(login, "/api/auth/login", {
        method: "POST",
        body: { email: uniqueEmail("login-ip"), password: "wrong-password" },
        ip,
      });
      expect(attempt.status).toBe(401);
    }

    const blocked = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email: uniqueEmail("login-ip"), password: "wrong-password" },
      ip,
    });
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("retry-after")).toBeTruthy();
  });
});

describe("signup rate limits", () => {
  it("blocks an IP after 5 signups in the window", async () => {
    const ip = uniqueIp();
    const limit = RATE_LIMITS.signupIp.limit;

    for (let i = 0; i < limit; i += 1) {
      const attempt = await callRoute(signup, "/api/auth/signup", {
        method: "POST",
        body: {
          name: `Test Signup ${i}`,
          email: uniqueEmail(`signup-${i}`),
          password: "password123",
        },
        ip,
      });
      expect(attempt.status).toBe(201);
    }

    const blocked = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: {
        name: "Test Signup Blocked",
        email: uniqueEmail("signup-blocked"),
        password: "password123",
      },
      ip,
    });
    expect(blocked.status).toBe(429);
    expect((blocked.body as { error: string }).error).toContain("Too many requests");
    expect(blocked.headers.get("retry-after")).toBeTruthy();
  });
});

describe("write rate limits", () => {
  it("blocks cart and wishlist writes after the per-user limit", async () => {
    const email = uniqueEmail("write-limit");
    const signupResult = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Test Writer", email, password: "password123" },
      ip: uniqueIp(),
    });
    expect(signupResult.status).toBe(201);
    const cookie = signupResult.cookie!;
    const userId = (signupResult.body as { user: { id: string } }).user.id;

    // Use up the user's write quota for this minute.
    const key = rateLimitKey("write:user", userId);
    const { limit, windowSeconds } = RATE_LIMITS.writeUser;
    await Promise.all(
      Array.from({ length: limit }, () =>
        consumeRateLimit({ key, limit, windowSeconds }),
      ),
    );

    const cartBlocked = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie,
      ip: uniqueIp(),
      body: { items: [{ productId: "cloudhop-bunny", quantity: 1 }] },
    });
    expect(cartBlocked.status).toBe(429);
    expect((cartBlocked.body as { error: string }).error).toContain("Too many requests");
    expect(cartBlocked.headers.get("retry-after")).toBeTruthy();

    const wishlistBlocked = await callRoute(putWishlist, "/api/wishlist", {
      method: "PUT",
      cookie,
      ip: uniqueIp(),
      body: { productIds: ["cloudhop-bunny"] },
    });
    expect(wishlistBlocked.status).toBe(429);
  });

  it("blocks writes from an IP after the per-IP limit", async () => {
    const email = uniqueEmail("write-ip");
    const signupResult = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Test IpWriter", email, password: "password123" },
      ip: uniqueIp(),
    });
    expect(signupResult.status).toBe(201);
    const cookie = signupResult.cookie!;
    const ip = uniqueIp();

    const key = rateLimitKey("write:ip", ip);
    const { limit, windowSeconds } = RATE_LIMITS.writeIp;
    await Promise.all(
      Array.from({ length: limit }, () =>
        consumeRateLimit({ key, limit, windowSeconds }),
      ),
    );

    const blocked = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie,
      ip,
      body: { items: [{ productId: "cloudhop-bunny", quantity: 1 }] },
    });
    expect(blocked.status).toBe(429);
  });
});
