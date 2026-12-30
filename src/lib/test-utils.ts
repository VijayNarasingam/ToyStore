import { db } from "./db";

let counter = 0;

export function uniqueEmail(label: string): string {
  counter += 1;
  return `test-${label}-${Date.now()}-${process.pid}-${counter}@example.test`;
}

export function uniqueIp(): string {
  counter += 1;
  return `10.${(counter % 200) + 1}.${Math.floor(Math.random() * 200) + 1}.${Math.floor(Math.random() * 200) + 1}`;
}

export interface RouteResult {
  status: number;
  body: unknown;
  cookie: string | null;
  setCookie: string | null;
  headers: Headers;
}

export interface RouteOptions {
  method?: string;
  body?: unknown;
  cookie?: string | null;
  ip?: string;
}

export async function callRoute(
  handler: (request: Request) => Promise<Response>,
  path: string,
  options: RouteOptions = {},
): Promise<RouteResult> {
  const headers: Record<string, string> = {
    "x-forwarded-for": options.ip ?? "127.0.0.1",
  };
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  if (options.cookie) {
    headers.cookie = options.cookie;
  }

  const request = new Request(`http://localhost${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const response = await handler(request);
  const setCookieList =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [];
  const setCookie = setCookieList[0] ?? response.headers.get("set-cookie");
  const cookie = setCookie ? setCookie.split(";")[0] : null;

  const text = await response.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = text;
  }

  return { status: response.status, body, cookie, setCookie, headers: response.headers };
}

/**
 * Removes every user created by the test suite. Child rows cascade. Stock
 * reserved by still-open test orders is returned first, so test orders never
 * change real stock counts.
 */
export async function cleanupTestUsers(): Promise<void> {
  await db().query(
    `UPDATE product_stock ps
     SET stock = ps.stock + x.qty
     FROM (
       SELECT oi.product_id, SUM(oi.quantity)::int AS qty
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       JOIN users u ON u.id = o.user_id
       WHERE u.email LIKE 'test-%@example.test' AND o.stock_returned = false
       GROUP BY oi.product_id
     ) x
     WHERE ps.product_id = x.product_id`,
  );
  await db().query(
    `DELETE FROM admin_audit_log
     WHERE target_id IN (
       SELECT o.id FROM orders o JOIN users u ON u.id = o.user_id
       WHERE u.email LIKE 'test-%@example.test'
     )`,
  );
  await db().query("DELETE FROM users WHERE email LIKE 'test-%@example.test'");
  await db().query("DELETE FROM rate_limits WHERE key LIKE '%@example.test%'");
}
