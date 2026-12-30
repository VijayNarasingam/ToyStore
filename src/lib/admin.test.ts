import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { POST as signup } from "@/app/api/auth/signup/route";
import { POST as login } from "@/app/api/auth/login/route";
import { PUT as putCart } from "@/app/api/cart/route";
import { POST as postOrder } from "@/app/api/orders/route";
import { GET as overview } from "@/app/api/admin/overview/route";
import { GET as adminOrders } from "@/app/api/admin/orders/route";
import {
  GET as adminOrder,
  PATCH as patchOrder,
} from "@/app/api/admin/orders/[id]/route";
import { GET as adminStock, PUT as putStock } from "@/app/api/admin/stock/route";
import { GET as adminCustomers } from "@/app/api/admin/customers/route";
import { GET as adminAudit } from "@/app/api/admin/audit/route";
import { db } from "./db";
import { getStockMap } from "./store-data";
import {
  callRoute,
  cleanupTestUsers,
  uniqueEmail,
  uniqueIp,
  type RouteOptions,
  type RouteResult,
} from "./test-utils";

let ownerCookie: string;
let auditStartId = 0;
let stockOriginal = 0;
const TEST_STOCK_PRODUCT = "laughing-llama";

beforeAll(async () => {
  const email = process.env.OWNER_EMAIL;
  const password = process.env.OWNER_PASSWORD;
  if (!email || !password) {
    throw new Error("Set OWNER_EMAIL and OWNER_PASSWORD in .env.local before tests.");
  }
  const result = await callRoute(login, "/api/auth/login", {
    method: "POST",
    body: { email, password },
    ip: uniqueIp(),
  });
  if (result.status !== 200) {
    throw new Error(`Owner login failed: ${result.status}`);
  }
  const user = (result.body as { user: { role: string } }).user;
  expect(user.role).toBe("owner");
  ownerCookie = result.cookie!;

  const rows = (await db().query(
    "SELECT COALESCE(MAX(id), 0)::int AS max_id FROM admin_audit_log",
  )) as { max_id: number }[];
  auditStartId = rows[0]?.max_id ?? 0;
  stockOriginal = (await getStockMap())[TEST_STOCK_PRODUCT];
});

afterAll(async () => {
  await db().query("UPDATE product_stock SET stock = $2 WHERE product_id = $1", [
    TEST_STOCK_PRODUCT,
    stockOriginal,
  ]);
  await db().query(
    "DELETE FROM admin_audit_log WHERE id > $1 AND target_type = 'product'",
    [auditStartId],
  );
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

async function createCustomer(label: string) {
  const email = uniqueEmail(label);
  const result = await callRoute(signup, "/api/auth/signup", {
    method: "POST",
    body: { name: `Test ${label}`, email, password: "password123" },
    ip: uniqueIp(),
  });
  expect(result.status).toBe(201);
  return { email, cookie: result.cookie! };
}

async function placeOrder(cookie: string, productId: string, quantity = 1) {
  const cart = await callRoute(putCart, "/api/cart", {
    method: "PUT",
    cookie,
    ip: uniqueIp(),
    body: { items: [{ productId, quantity }] },
  });
  expect(cart.status).toBe(200);
  const result = await callRoute(postOrder, "/api/orders", {
    method: "POST",
    cookie,
    ip: uniqueIp(),
    body: VALID_ORDER,
  });
  expect(result.status).toBe(201);
  return (result.body as { order: { id: string } }).order.id;
}

type OrderHandler = (
  request: Request,
  context: { params: Promise<{ id: string }> },
) => Promise<Response>;

function callOrder(
  handler: OrderHandler,
  orderId: string,
  options: RouteOptions = {},
): Promise<RouteResult> {
  return callRoute(
    (request) => handler(request, { params: Promise.resolve({ id: orderId }) }),
    `/api/admin/orders/${orderId}`,
    options,
  );
}

describe("admin role checks", () => {
  it("returns 401 for guests on every admin API", async () => {
    for (const response of [
      await callRoute(overview, "/api/admin/overview"),
      await callRoute(adminOrders, "/api/admin/orders"),
      await callRoute(adminAudit, "/api/admin/audit"),
      await callRoute(adminStock, "/api/admin/stock"),
      await callRoute(adminCustomers, "/api/admin/customers"),
      await callOrder(adminOrder, "TB-AAAAAA"),
      await callOrder(patchOrder, "TB-AAAAAA", {
        method: "PATCH",
        body: { action: "accept" },
      }),
      await callRoute(putStock, "/api/admin/stock", {
        method: "PUT",
        body: { productId: TEST_STOCK_PRODUCT, stock: 1 },
      }),
    ]) {
      expect(response.status).toBe(401);
    }
  });

  it("returns 403 for customers on every admin API", async () => {
    const customer = await createCustomer("forbidden");
    const orderId = await placeOrder(customer.cookie, "picnic-panic");

    for (const response of [
      await callRoute(overview, "/api/admin/overview", { cookie: customer.cookie }),
      await callRoute(adminOrders, "/api/admin/orders", { cookie: customer.cookie }),
      await callRoute(adminAudit, "/api/admin/audit", { cookie: customer.cookie }),
      await callRoute(adminStock, "/api/admin/stock", { cookie: customer.cookie }),
      await callRoute(adminCustomers, "/api/admin/customers", { cookie: customer.cookie }),
      await callOrder(adminOrder, orderId, { cookie: customer.cookie }),
      await callOrder(patchOrder, orderId, {
        cookie: customer.cookie,
        method: "PATCH",
        body: { action: "accept" },
      }),
      await callRoute(putStock, "/api/admin/stock", {
        cookie: customer.cookie,
        method: "PUT",
        body: { productId: TEST_STOCK_PRODUCT, stock: 1 },
      }),
    ]) {
      expect(response.status).toBe(403);
    }
  });
});

describe("owner admin actions", () => {
  it("shows dashboard stats, stock, customers and audit list", async () => {
    const stats = await callRoute(overview, "/api/admin/overview", { cookie: ownerCookie });
    expect(stats.status).toBe(200);
    const body = stats.body as {
      stats: { todayOrders: number; pendingCount: number; totalOrders: number };
      audit: unknown[];
    };
    expect(typeof body.stats.todayOrders).toBe("number");
    expect(typeof body.stats.pendingCount).toBe("number");
    expect(typeof body.stats.totalOrders).toBe("number");
    expect(Array.isArray(body.audit)).toBe(true);

    const stock = await callRoute(adminStock, "/api/admin/stock", { cookie: ownerCookie });
    expect(stock.status).toBe(200);
    expect((stock.body as { items: unknown[] }).items.length).toBe(15);

    const customers = await callRoute(adminCustomers, "/api/admin/customers", { cookie: ownerCookie });
    expect(customers.status).toBe(200);
    expect(Array.isArray((customers.body as { customers: unknown[] }).customers)).toBe(true);

    const audit = await callRoute(adminAudit, "/api/admin/audit", { cookie: ownerCookie });
    expect(audit.status).toBe(200);
    expect(Array.isArray((audit.body as { entries: unknown[] }).entries)).toBe(true);
  });

  it("accepts, moves, tracks and delivers an order in order", async () => {
    const customer = await createCustomer("flow");
    const orderId = await placeOrder(customer.cookie, "picnic-panic");

    const accept = await callOrder(patchOrder, orderId, {
      cookie: ownerCookie,
      method: "PATCH",
      body: { action: "accept" },
    });
    expect(accept.status).toBe(200);
    expect((accept.body as { order: { status: string } }).order.status).toBe("accepted");

    // Accepting twice is blocked.
    const again = await callOrder(patchOrder, orderId, {
      cookie: ownerCookie,
      method: "PATCH",
      body: { action: "accept" },
    });
    expect(again.status).toBe(409);

    for (const status of ["packed", "shipped", "out_for_delivery", "delivered"]) {
      const move = await callOrder(patchOrder, orderId, {
        cookie: ownerCookie,
        method: "PATCH",
        body: { action: "status", status },
      });
      expect(move.status).toBe(200);
      expect((move.body as { order: { status: string } }).order.status).toBe(status);
    }

    const tracking = await callOrder(patchOrder, orderId, {
      cookie: ownerCookie,
      method: "PATCH",
      body: { action: "tracking", trackingNumber: "TRK-123456" },
    });
    expect(tracking.status).toBe(200);
    expect((tracking.body as { order: { trackingNumber: string } }).order.trackingNumber).toBe(
      "TRK-123456",
    );

    const detail = await callOrder(adminOrder, orderId, { cookie: ownerCookie });
    const order = (detail.body as {
      order: { timeline: { status: string }[]; trackingNumber: string };
    }).order;
    expect(order.timeline.map((entry) => entry.status)).toEqual([
      "placed",
      "accepted",
      "packed",
      "shipped",
      "out_for_delivery",
      "delivered",
    ]);

    const illegal = await callOrder(patchOrder, orderId, {
      cookie: ownerCookie,
      method: "PATCH",
      body: { action: "status", status: "accepted" },
    });
    expect(illegal.status).toBe(409);

    // Audit rows were written for the accept and status actions.
    const auditRows = (await db().query(
      "SELECT action FROM admin_audit_log WHERE target_id = $1 ORDER BY id ASC",
      [orderId],
    )) as { action: string }[];
    const actions = auditRows.map((row) => row.action);
    expect(actions).toContain("order.accept");
    expect(actions).toContain("order.status");
    expect(actions).toContain("order.tracking");
  });

  it("rejects an order with a reason and returns its stock", async () => {
    const productId = "doodle-dash";
    const before = (await getStockMap())[productId];
    const customer = await createCustomer("reject");
    const orderId = await placeOrder(customer.cookie, productId, 2);
    expect((await getStockMap())[productId]).toBe(before - 2);

    const noReason = await callOrder(patchOrder, orderId, {
      cookie: ownerCookie,
      method: "PATCH",
      body: { action: "reject", reason: "" },
    });
    expect(noReason.status).toBe(400);

    const rejected = await callOrder(patchOrder, orderId, {
      cookie: ownerCookie,
      method: "PATCH",
      body: { action: "reject", reason: "Damaged box" },
    });
    expect(rejected.status).toBe(200);
    const order = (rejected.body as {
      order: { status: string; cancelReason: string };
    }).order;
    expect(order.status).toBe("cancelled");
    expect(order.cancelReason).toBe("Damaged box");
    expect((await getStockMap())[productId]).toBe(before);
  });

  it("lets the owner change stock and filters the order list", async () => {
    const put = await callRoute(putStock, "/api/admin/stock", {
      cookie: ownerCookie,
      method: "PUT",
      body: { productId: TEST_STOCK_PRODUCT, stock: 3 },
    });
    expect(put.status).toBe(200);
    expect((await getStockMap())[TEST_STOCK_PRODUCT]).toBe(3);

    const negative = await callRoute(putStock, "/api/admin/stock", {
      cookie: ownerCookie,
      method: "PUT",
      body: { productId: TEST_STOCK_PRODUCT, stock: -1 },
    });
    expect(negative.status).toBe(400);

    const customer = await createCustomer("filter");
    const orderId = await placeOrder(customer.cookie, "picnic-panic");

    const placed = await callRoute(
      adminOrders,
      "/api/admin/orders?status=placed",
      { cookie: ownerCookie },
    );
    expect(placed.status).toBe(200);
    const placedOrders = (placed.body as { orders: { id: string; status: string }[] }).orders;
    expect(placedOrders.some((entry) => entry.id === orderId)).toBe(true);
    expect(placedOrders.every((entry) => entry.status === "placed")).toBe(true);

    const delivered = await callRoute(
      adminOrders,
      "/api/admin/orders?status=delivered",
      { cookie: ownerCookie },
    );
    const deliveredOrders = (delivered.body as { orders: { id: string }[] }).orders;
    expect(deliveredOrders.some((entry) => entry.id === orderId)).toBe(false);
  });
});
