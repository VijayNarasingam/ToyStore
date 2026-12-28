import { afterAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { GET as getCart, PUT as putCart, DELETE as deleteCart } from "@/app/api/cart/route";
import { GET as getWishlist, PUT as putWishlist } from "@/app/api/wishlist/route";
import { GET as getOrders, POST as postOrder } from "@/app/api/orders/route";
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
  if (result.status !== 201) {
    throw new Error(`Signup failed: ${result.status}`);
  }
  return {
    email,
    cookie: result.cookie!,
    user: (result.body as { user: { id: string } }).user,
  };
}

const VALID_ORDER = {
  name: "Ananya Sharma",
  phone: "+91 98765 43210",
  address: "Flat 4B, 12 MG Road",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560001",
  paymentMethod: "cod",
};

describe("multi-user data isolation", () => {
  it("keeps cart, wishlist and orders separate between users", async () => {
    const userA = await createUser("alice");
    const userB = await createUser("bob");

    // User A saves a cart and wishlist.
    const cartA = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie: userA.cookie,
      ip: uniqueIp(),
      body: {
        items: [
          { productId: "starlight-story-blocks", quantity: 2 },
          { productId: "cloudhop-bunny", quantity: 1 },
        ],
      },
    });
    expect(cartA.status).toBe(200);
    expect(cartA.body).toEqual({
      items: [
        { productId: "starlight-story-blocks", quantity: 2 },
        { productId: "cloudhop-bunny", quantity: 1 },
      ],
    });

    const wishA = await callRoute(putWishlist, "/api/wishlist", {
      method: "PUT",
      cookie: userA.cookie,
      ip: uniqueIp(),
      body: { productIds: ["cloudhop-bunny"] },
    });
    expect(wishA.status).toBe(200);

    // User B sees nothing of A.
    const cartB = await callRoute(getCart, "/api/cart", { cookie: userB.cookie });
    expect(cartB.status).toBe(200);
    expect(cartB.body).toEqual({ items: [] });

    const wishB = await callRoute(getWishlist, "/api/wishlist", {
      cookie: userB.cookie,
    });
    expect(wishB.status).toBe(200);
    expect(wishB.body).toEqual({ productIds: [] });

    const ordersB = await callRoute(getOrders, "/api/orders", {
      cookie: userB.cookie,
    });
    expect(ordersB.status).toBe(200);
    expect(ordersB.body).toEqual({ orders: [] });

    // User B tries to write into A's account by sending A's id in the body.
    const spoofCart = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie: userB.cookie,
      ip: uniqueIp(),
      body: {
        userId: userA.user.id,
        user_id: userA.user.id,
        items: [{ productId: "picnic-panic", quantity: 1 }],
      },
    });
    expect(spoofCart.status).toBe(200);
    expect(spoofCart.body).toEqual({
      items: [{ productId: "picnic-panic", quantity: 1 }],
    });

    const spoofWishlist = await callRoute(putWishlist, "/api/wishlist", {
      method: "PUT",
      cookie: userB.cookie,
      ip: uniqueIp(),
      body: { userId: userA.user.id, productIds: ["laughing-llama"] },
    });
    expect(spoofWishlist.status).toBe(200);

    // A's data did not change.
    const cartAAfter = await callRoute(getCart, "/api/cart", {
      cookie: userA.cookie,
    });
    expect(cartAAfter.body).toEqual({
      items: [
        { productId: "starlight-story-blocks", quantity: 2 },
        { productId: "cloudhop-bunny", quantity: 1 },
      ],
    });

    const wishAAfter = await callRoute(getWishlist, "/api/wishlist", {
      cookie: userA.cookie,
    });
    expect(wishAAfter.body).toEqual({ productIds: ["cloudhop-bunny"] });

    // B clearing its cart must not clear A's cart.
    const clearB = await callRoute(deleteCart, "/api/cart", {
      method: "DELETE",
      cookie: userB.cookie,
      ip: uniqueIp(),
    });
    expect(clearB.status).toBe(200);
    const cartAAfterClear = await callRoute(getCart, "/api/cart", {
      cookie: userA.cookie,
    });
    expect(cartAAfterClear.body).toEqual({
      items: [
        { productId: "starlight-story-blocks", quantity: 2 },
        { productId: "cloudhop-bunny", quantity: 1 },
      ],
    });

    // A places an order. Prices are recalculated on the server.
    const orderA = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie: userA.cookie,
      ip: uniqueIp(),
      body: VALID_ORDER,
    });
    expect(orderA.status).toBe(201);
    const orderBody = orderA.body as {
      order: {
        id: string;
        items: { productId: string; quantity: number; lineTotal: number }[];
        summary: { subtotal: number; discount: number; shipping: number; total: number };
      };
    };
    expect(orderBody.order.id).toMatch(/^TB-[A-Z0-9]{6}$/);
    expect(orderBody.order.items).toHaveLength(2);
    expect(orderBody.order.summary.subtotal).toBe(899 * 2 + 749);
    expect(orderBody.order.summary.discount).toBe(255);
    expect(orderBody.order.summary.shipping).toBe(0);
    expect(orderBody.order.summary.total).toBe(2547 - 255);

    // A's cart is empty after the order; B still sees no orders.
    const cartAfterOrder = await callRoute(getCart, "/api/cart", {
      cookie: userA.cookie,
    });
    expect(cartAfterOrder.body).toEqual({ items: [] });

    const ordersAAfter = await callRoute(getOrders, "/api/orders", {
      cookie: userA.cookie,
    });
    const ordersABody = ordersAAfter.body as { orders: { id: string }[] };
    expect(ordersABody.orders).toHaveLength(1);
    expect(ordersABody.orders[0].id).toBe(orderBody.order.id);

    const ordersBAfter = await callRoute(getOrders, "/api/orders", {
      cookie: userB.cookie,
    });
    expect(ordersBAfter.body).toEqual({ orders: [] });

    // B cannot place an order from A's cart (B's bag is empty).
    const orderB = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie: userB.cookie,
      ip: uniqueIp(),
      body: VALID_ORDER,
    });
    expect(orderB.status).toBe(400);
  });

  it("requires a session for every data route", async () => {
    const routes = [
      await callRoute(getCart, "/api/cart"),
      await callRoute(putCart, "/api/cart", {
        method: "PUT",
        body: { items: [{ productId: "cloudhop-bunny", quantity: 1 }] },
      }),
      await callRoute(deleteCart, "/api/cart", { method: "DELETE" }),
      await callRoute(getWishlist, "/api/wishlist"),
      await callRoute(putWishlist, "/api/wishlist", {
        method: "PUT",
        body: { productIds: ["cloudhop-bunny"] },
      }),
      await callRoute(getOrders, "/api/orders"),
      await callRoute(postOrder, "/api/orders", {
        method: "POST",
        body: VALID_ORDER,
      }),
    ];

    for (const result of routes) {
      expect(result.status).toBe(401);
    }
  });

  it("rejects an invalid session cookie", async () => {
    const result = await callRoute(getCart, "/api/cart", {
      cookie: "toybox_session=not-a-real-token",
    });
    expect(result.status).toBe(401);
  });

  it("validates cart and order input on the server", async () => {
    const user = await createUser("validator");

    const badQuantity = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie: user.cookie,
      ip: uniqueIp(),
      body: { items: [{ productId: "cloudhop-bunny", quantity: 99 }] },
    });
    expect(badQuantity.status).toBe(400);

    // Unknown products are dropped, not saved.
    const unknown = await callRoute(putCart, "/api/cart", {
      method: "PUT",
      cookie: user.cookie,
      ip: uniqueIp(),
      body: {
        items: [
          { productId: "ghost-toy", quantity: 1 },
          { productId: "cloudhop-bunny", quantity: 1 },
        ],
      },
    });
    expect(unknown.status).toBe(200);
    expect(unknown.body).toEqual({
      items: [{ productId: "cloudhop-bunny", quantity: 1 }],
    });

    // Invalid checkout data is rejected and the cart stays.
    const badOrder = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie: user.cookie,
      ip: uniqueIp(),
      body: { ...VALID_ORDER, phone: "12345", pincode: "060001" },
    });
    expect(badOrder.status).toBe(400);

    const cartStill = await callRoute(getCart, "/api/cart", {
      cookie: user.cookie,
    });
    expect(cartStill.body).toEqual({
      items: [{ productId: "cloudhop-bunny", quantity: 1 }],
    });
  });
});
