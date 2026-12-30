import { afterAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as login } from "@/app/api/auth/login/route";
import { GET as me } from "@/app/api/auth/me/route";
import { GET as getCart, PUT as putCart } from "@/app/api/cart/route";
import { GET as getWishlist, PUT as putWishlist } from "@/app/api/wishlist/route";
import {
  callRoute,
  cleanupTestUsers,
  uniqueEmail,
  uniqueIp,
} from "./test-utils";

afterAll(async () => {
  await cleanupTestUsers();
});

describe("cart and wishlist persistence", () => {
  it("keeps the cart after a page reload and after a new login", async () => {
    const email = uniqueEmail("reload");
    const password = "password123";

    const signupResult = await callRoute(signup, "/api/auth/signup", {
      method: "POST",
      body: { name: "Test Reload", email, password },
      ip: uniqueIp(),
    });
    expect(signupResult.status).toBe(201);
    const cookie = signupResult.cookie!;

    const saved = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie,
      ip: uniqueIp(),
      body: {
        items: [
          { productId: "comet-crunch-racer", quantity: 1 },
          { productId: "cloudhop-bunny", quantity: 3 },
        ],
      },
    });
    expect(saved.status).toBe(200);

    await callRoute(putWishlist, "/api/wishlist", {
      method: "PUT",
      cookie,
      ip: uniqueIp(),
      body: { productIds: ["cloudhop-bunny", "picnic-panic"] },
    });

    // Simulates a page reload: the app calls /api/auth/me with the same cookie.
    const reload = await callRoute(me, "/api/auth/me", { cookie });
    expect(reload.status).toBe(200);
    expect(reload.body).toEqual({
      user: {
        id: (signupResult.body as { user: { id: string } }).user.id,
        name: "Test Reload",
        email,
        role: "customer",
      },
      cart: [
        { productId: "comet-crunch-racer", quantity: 1 },
        { productId: "cloudhop-bunny", quantity: 3 },
      ],
      wishlist: ["cloudhop-bunny", "picnic-panic"],
    });

    // Updating a quantity is saved too.
    await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie,
      ip: uniqueIp(),
      body: {
        items: [
          { productId: "comet-crunch-racer", quantity: 1 },
          { productId: "cloudhop-bunny", quantity: 2 },
        ],
      },
    });

    // A fresh login on another browser/device returns the same saved data.
    const loginResult = await callRoute(login, "/api/auth/login", {
      method: "POST",
      body: { email, password },
      ip: uniqueIp(),
    });
    expect(loginResult.status).toBe(200);
    const secondCookie = loginResult.cookie!;
    expect(secondCookie).not.toBe(cookie);

    const cart = await callRoute(getCart, "/api/cart", { cookie: secondCookie });
    expect(cart.body).toEqual({
      items: [
        { productId: "comet-crunch-racer", quantity: 1 },
        { productId: "cloudhop-bunny", quantity: 2 },
      ],
    });

    const wishlist = await callRoute(getWishlist, "/api/wishlist", {
      cookie: secondCookie,
    });
    expect(wishlist.body).toEqual({
      productIds: ["cloudhop-bunny", "picnic-panic"],
    });
  });
});
