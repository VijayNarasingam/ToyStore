import { afterAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { PUT as putCart } from "@/app/api/cart/route";
import { POST as postOrder } from "@/app/api/orders/route";
import { POST as cancelOrder } from "@/app/api/orders/[id]/cancel/route";
import { db } from "./db";
import { getStockMap } from "./store-data";
import {
  callRoute,
  cleanupTestUsers,
  uniqueEmail,
  uniqueIp,
} from "./test-utils";

afterAll(async () => {
  await cleanupTestUsers();
});

const VALID_ORDER = {
  name: "Ananya Sharma",
  phone: "+91 98765 43210",
  address: "Flat 4B, 12 MG Road",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560001",
  paymentMethod: "cod",
};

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
  return { email, cookie: result.cookie! };
}

async function setCart(cookie: string, items: { productId: string; quantity: number }[]) {
  const result = await callRoute(putCart, "/api/cart", {
    method: "PUT",
    cookie,
    ip: uniqueIp(),
    body: { items },
  });
  expect(result.status).toBe(200);
}

function cancelHandler(orderId: string) {
  return (request: Request) => cancelOrder(request, { params: Promise.resolve({ id: orderId }) });
}

describe("payment method blocking", () => {
  it("rejects UPI and Card orders on the server", async () => {
    const user = await createUser("pay");
    await setCart(user.cookie, [{ productId: "picnic-panic", quantity: 1 }]);

    for (const paymentMethod of ["upi", "card"]) {
      const result = await callRoute(postOrder, "/api/orders", {
        method: "POST",
        cookie: user.cookie,
        ip: uniqueIp(),
        body: { ...VALID_ORDER, paymentMethod },
      });
      expect(result.status).toBe(400);
      expect((result.body as { error: string }).error).toContain("coming soon");
    }

    // The bag is still there after the blocked attempts.
    const ok = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie: user.cookie,
      ip: uniqueIp(),
      body: VALID_ORDER,
    });
    expect(ok.status).toBe(201);
    const order = (ok.body as { order: Record<string, unknown> }).order;
    expect(order.paymentMethod).toBe("cod");
    expect(order.paymentStatus).toBe("cod_pending");
    expect(order.status).toBe("placed");
  });
});

describe("stock and oversell", () => {
  it("reduces stock on order and returns it on customer cancel", async () => {
    const before = (await getStockMap())["moonlight-map-maze"];
    const user = await createUser("stock");
    await setCart(user.cookie, [{ productId: "moonlight-map-maze", quantity: 2 }]);

    const placed = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie: user.cookie,
      ip: uniqueIp(),
      body: VALID_ORDER,
    });
    expect(placed.status).toBe(201);
    const orderId = (placed.body as { order: { id: string } }).order.id;

    const during = await getStockMap();
    expect(during["moonlight-map-maze"]).toBe(before - 2);

    const cancelled = await callRoute(cancelHandler(orderId), `/api/orders/${orderId}/cancel`, {
      method: "POST",
      cookie: user.cookie,
      ip: uniqueIp(),
    });
    expect(cancelled.status).toBe(200);
    const body = (cancelled.body as { order: { status: string; timeline: { status: string }[] } }).order;
    expect(body.status).toBe("cancelled");
    expect(body.timeline.map((entry) => entry.status)).toEqual(["placed", "cancelled"]);

    const after = await getStockMap();
    expect(after["moonlight-map-maze"]).toBe(before);

    // A cancelled order cannot be cancelled again.
    const again = await callRoute(cancelHandler(orderId), `/api/orders/${orderId}/cancel`, {
      method: "POST",
      cookie: user.cookie,
      ip: uniqueIp(),
    });
    expect(again.status).toBe(409);
  });

  it("sells the last item only once when two users order at the same time", async () => {
    const productId = "moonlight-map-maze";
    const original = (await getStockMap())[productId];
    await db().query("UPDATE product_stock SET stock = 1 WHERE product_id = $1", [productId]);

    try {
      const userA = await createUser("race-a");
      const userB = await createUser("race-b");
      await setCart(userA.cookie, [{ productId, quantity: 1 }]);
      await setCart(userB.cookie, [{ productId, quantity: 1 }]);

      const [a, b] = await Promise.all([
        callRoute(postOrder, "/api/orders", {
          method: "POST",
          cookie: userA.cookie,
          ip: uniqueIp(),
          body: VALID_ORDER,
        }),
        callRoute(postOrder, "/api/orders", {
          method: "POST",
          cookie: userB.cookie,
          ip: uniqueIp(),
          body: VALID_ORDER,
        }),
      ]);

      const statuses = [a.status, b.status].sort();
      expect(statuses).toEqual([201, 409]);

      const stock = await getStockMap();
      expect(stock[productId]).toBe(0);

      // Cancel the winner so the stock comes back.
      const winner = a.status === 201 ? a : b;
      const winnerCookie = a.status === 201 ? userA.cookie : userB.cookie;
      const orderId = (winner.body as { order: { id: string } }).order.id;
      const cancel = await callRoute(cancelHandler(orderId), `/api/orders/${orderId}/cancel`, {
        method: "POST",
        cookie: winnerCookie,
        ip: uniqueIp(),
      });
      expect(cancel.status).toBe(200);
      expect((await getStockMap())[productId]).toBe(1);
    } finally {
      await db().query("UPDATE product_stock SET stock = $2 WHERE product_id = $1", [
        productId,
        original,
      ]);
    }
  });
});
