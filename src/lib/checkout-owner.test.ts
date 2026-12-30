import { afterAll, describe, expect, it } from "vitest";
import { POST as login } from "@/app/api/auth/login/route";
import { POST as signup } from "@/app/api/auth/signup/route";
import { PUT as putCart, DELETE as deleteCart } from "@/app/api/cart/route";
import { POST as postOrder } from "@/app/api/orders/route";
import { callRoute, cleanupTestUsers, uniqueEmail, uniqueIp } from "./test-utils";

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
  paymentMethod: "cod" as const,
};

async function ownerSession() {
  const result = await callRoute(login, "/api/auth/login", {
    method: "POST",
    body: {
      email: process.env.OWNER_EMAIL!,
      password: process.env.OWNER_PASSWORD!,
    },
    ip: uniqueIp(),
  });
  expect(result.status).toBe(200);
  expect((result.body as { user: { role: string } }).user.role).toBe("owner");
  return result.cookie!;
}

async function customerSession(label: string) {
  const email = uniqueEmail(label);
  const result = await callRoute(signup, "/api/auth/signup", {
    method: "POST",
    body: { name: `Test ${label}`, email, password: "password123" },
    ip: uniqueIp(),
  });
  expect(result.status).toBe(201);
  return result.cookie!;
}

async function setCart(cookie: string, items: { productId: string; quantity: number }[]) {
  const result = await callRoute(putCart, "/api/cart", {
    method: "PUT",
    cookie,
    ip: uniqueIp(),
    body: { items },
  });
  return result;
}

describe("owner cannot purchase", () => {
  it("blocks the owner from adding items to the cart", async () => {
    const cookie = await ownerSession();
    const result = await setCart(cookie, [{ productId: "picnic-panic", quantity: 1 }]);
    expect(result.status).toBe(403);
    expect((result.body as { error: string }).error).toContain("Owner accounts cannot");
  });

  it("blocks the owner from clearing the cart", async () => {
    const cookie = await ownerSession();
    const result = await callRoute(deleteCart, "/api/cart", {
      method: "DELETE",
      cookie,
      ip: uniqueIp(),
    });
    expect(result.status).toBe(403);
    expect((result.body as { error: string }).error).toContain("Owner accounts cannot");
  });

  it("blocks the owner from placing an order", async () => {
    const cookie = await ownerSession();
    const result = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie,
      ip: uniqueIp(),
      body: VALID_ORDER,
    });
    expect(result.status).toBe(403);
    expect((result.body as { error: string }).error).toContain("Owner accounts cannot");
  });
});

describe("customer can still purchase", () => {
  it("lets a customer add to cart and place an order", async () => {
    const cookie = await customerSession("can-buy");
    const cart = await setCart(cookie, [{ productId: "picnic-panic", quantity: 1 }]);
    expect(cart.status).toBe(200);

    const placed = await callRoute(postOrder, "/api/orders", {
      method: "POST",
      cookie,
      ip: uniqueIp(),
      body: VALID_ORDER,
    });
    expect(placed.status).toBe(201);
    const order = (placed.body as { order: { paymentMethod: string; paymentStatus: string; status: string } }).order;
    expect(order.paymentMethod).toBe("cod");
    expect(order.paymentStatus).toBe("cod_pending");
    expect(order.status).toBe("placed");
  });
});
