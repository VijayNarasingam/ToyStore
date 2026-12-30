import { db, ensureSchema } from "./db";
import { ApiError } from "./api";
import { PRODUCTS } from "./products";
import {
  getCartSummary,
  type CartLine,
  type CartSummary,
} from "./cart";
import { createOrderRef, type PaymentMethod } from "./checkout";
import type { OrderStatus } from "./order-status";
import { normalizeCartItems, normalizeWishlist } from "./validation";

export type CartItems = CartLine[];

export interface OrderItemRecord {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderTimelineEntry {
  status: OrderStatus;
  note: string | null;
  createdAt: string;
}

export interface OrderRecord {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  paymentStatus: string;
  status: OrderStatus;
  trackingNumber: string | null;
  cancelReason: string | null;
  items: OrderItemRecord[];
  summary: CartSummary;
  timeline: OrderTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderInput {
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
}

/* ---------- Stock (shared product_stock table, seeded from the catalog) ---------- */

export async function getStockMap(): Promise<Record<string, number>> {
  await ensureSchema();
  const rows = (await db().query(
    "SELECT product_id, stock FROM product_stock",
  )) as { product_id: string; stock: number }[];
  const map: Record<string, number> = {};
  for (const row of rows) {
    map[row.product_id] = row.stock;
  }
  return map;
}

export async function getProductStock(productId: string): Promise<number> {
  await ensureSchema();
  const rows = (await db().query(
    "SELECT stock FROM product_stock WHERE product_id = $1",
    [productId],
  )) as { stock: number }[];
  return rows[0]?.stock ?? 0;
}

/* ---------- Cart (always scoped by user id from the session) ---------- */

export async function getCart(userId: string): Promise<CartItems> {
  await ensureSchema();
  const rows = (await db().query(
    `SELECT product_id, quantity
     FROM cart_items
     WHERE user_id = $1
     ORDER BY position ASC, product_id ASC`,
    [userId],
  )) as { product_id: string; quantity: number }[];
  return rows.map((row) => ({
    productId: row.product_id,
    quantity: row.quantity,
  }));
}

export async function replaceCart(
  userId: string,
  items: { productId: string; quantity: number }[],
): Promise<CartItems> {
  await ensureSchema();
  const clean = normalizeCartItems(items);
  const sql = db();
  await sql.transaction([
    sql`DELETE FROM cart_items WHERE user_id = ${userId}::uuid`,
    sql`INSERT INTO cart_items (user_id, product_id, quantity, position)
        SELECT ${userId}::uuid,
               t.item->>'productId',
               (t.item->>'quantity')::int,
               (t.ord - 1)::int
        FROM jsonb_array_elements(${JSON.stringify(clean)}::jsonb)
             WITH ORDINALITY AS t(item, ord)`,
  ]);
  return clean;
}

export async function clearCart(userId: string): Promise<void> {
  await ensureSchema();
  await db().query("DELETE FROM cart_items WHERE user_id = $1", [userId]);
}

/* ---------- Wishlist (always scoped by user id from the session) ---------- */

export async function getWishlist(userId: string): Promise<string[]> {
  await ensureSchema();
  const rows = (await db().query(
    `SELECT product_id
     FROM wishlist_items
     WHERE user_id = $1
     ORDER BY created_at ASC, product_id ASC`,
    [userId],
  )) as { product_id: string }[];
  return rows.map((row) => row.product_id);
}

export async function replaceWishlist(
  userId: string,
  productIds: string[],
): Promise<string[]> {
  await ensureSchema();
  const clean = normalizeWishlist(productIds);
  const sql = db();
  const values = JSON.stringify(clean);
  await sql.transaction([
    sql`DELETE FROM wishlist_items WHERE user_id = ${userId}::uuid`,
    sql`INSERT INTO wishlist_items (user_id, product_id, created_at)
        SELECT ${userId}::uuid, t.item, now() + (t.ord * interval '1 millisecond')
        FROM jsonb_array_elements_text(${values}::jsonb)
             WITH ORDINALITY AS t(item, ord)`,
  ]);
  return clean;
}

/* ---------- Orders (always scoped by user id from the session) ---------- */

export interface OrderRow {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: PaymentMethod;
  payment_status: string;
  status: OrderStatus;
  tracking_number: string | null;
  cancel_reason: string | null;
  stock_returned: boolean;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  item_count: number;
  created_at: string;
  updated_at: string;
}

export interface OrderItemRow {
  order_id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  line_total: number;
}

interface HistoryRow {
  order_id: string;
  status: OrderStatus;
  note: string | null;
  created_at: string;
}

export function toOrderRecord(
  row: OrderRow,
  items: OrderItemRecord[],
  timeline: OrderTimelineEntry[],
): OrderRecord {
  const subtotal = row.subtotal;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: row.address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    status: row.status,
    trackingNumber: row.tracking_number,
    cancelReason: row.cancel_reason,
    items,
    summary: {
      itemCount: row.item_count,
      subtotal,
      discount: row.discount,
      shipping: row.shipping,
      total: row.total,
      amountToFreeShipping: Math.max(0, 999 - subtotal),
      amountToBundle: Math.max(0, 1500 - subtotal),
    },
    timeline,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function errorCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) {
    return undefined;
  }
  return (error as { code?: string }).code;
}

export async function createOrder(
  userId: string,
  input: OrderInput,
): Promise<OrderRecord> {
  await ensureSchema();
  const cart = await getCart(userId);
  const summary = getCartSummary(cart, PRODUCTS);

  const items: OrderItemRecord[] = cart.flatMap((line) => {
    const product = PRODUCTS.find((entry) => entry.id === line.productId);
    if (!product || line.quantity <= 0) {
      return [];
    }
    return [
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: line.quantity,
        lineTotal: product.price * line.quantity,
      },
    ];
  });

  if (items.length === 0) {
    throw new ApiError(400, "Your bag is empty. Add a toy before checking out.");
  }

  // Friendly stock check first. The transaction below is the real guard.
  const stock = await getStockMap();
  for (const item of items) {
    const available = stock[item.productId] ?? 0;
    if (available <= 0) {
      throw new ApiError(
        409,
        `${item.name} is out of stock. Remove it from your bag to continue.`,
      );
    }
    if (available < item.quantity) {
      throw new ApiError(
        409,
        `Only ${available} of ${item.name} left in stock. Update your bag to continue.`,
      );
    }
  }

  // Totals were calculated from the catalog above, never from client data.
  const sql = db();
  const itemsJson = JSON.stringify(items);

  let orderId: string | null = null;
  const createdAt = new Date();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = createOrderRef();
    try {
      await sql.transaction([
        // Atomic stock check and reduction. The division by zero raises an
        // error when any line cannot be fully reserved, which rolls back the
        // whole order so two shoppers can never buy the same last item.
        sql`WITH req AS (
              SELECT (item->>'productId') AS product_id,
                     (item->>'quantity')::int AS qty
              FROM jsonb_array_elements(${itemsJson}::jsonb) AS item
            ),
            upd AS (
              UPDATE product_stock ps
              SET stock = ps.stock - req.qty, updated_at = now()
              FROM req
              WHERE ps.product_id = req.product_id AND ps.stock >= req.qty
              RETURNING ps.product_id
            )
            SELECT 1 / (CASE
              WHEN (SELECT count(*) FROM upd) = (SELECT count(*) FROM req)
                THEN 1
              ELSE 0
            END) AS ok`,
        sql`INSERT INTO orders (
              id, user_id, name, phone, address, city, state, pincode,
              payment_method, payment_status, status, subtotal, discount,
              shipping, total, item_count
            ) VALUES (
              ${id}, ${userId}::uuid, ${input.name}, ${input.phone},
              ${input.address}, ${input.city}, ${input.state}, ${input.pincode},
              ${input.paymentMethod}, 'cod_pending', 'placed',
              ${summary.subtotal}, ${summary.discount}, ${summary.shipping},
              ${summary.total}, ${summary.itemCount}
            )`,
        sql`INSERT INTO order_items (
              order_id, product_id, name, price, quantity, line_total
            )
            SELECT ${id},
                   t.item->>'productId',
                   t.item->>'name',
                   (t.item->>'price')::int,
                   (t.item->>'quantity')::int,
                   (t.item->>'lineTotal')::int
            FROM jsonb_array_elements(${itemsJson}::jsonb) AS t(item)`,
        sql`INSERT INTO order_status_history (order_id, status, note)
            VALUES (${id}, 'placed', 'Order placed with Cash on Delivery')`,
        sql`DELETE FROM cart_items WHERE user_id = ${userId}::uuid`,
      ]);
      orderId = id;
      break;
    } catch (error) {
      const code = errorCode(error);
      if (code === "22012" || code === "23514") {
        // Stock ran out between the check and the transaction.
        throw new ApiError(
          409,
          "Sorry, a toy in your bag just sold out. Please update your bag and try again.",
        );
      }
      if (code !== "23505" || attempt === 4) {
        throw error;
      }
    }
  }

  if (!orderId) {
    throw new Error("Could not create a unique order reference.");
  }

  return {
    id: orderId,
    ...input,
    paymentStatus: "cod_pending",
    status: "placed",
    trackingNumber: null,
    cancelReason: null,
    items,
    summary,
    timeline: [
      {
        status: "placed",
        note: "Order placed with Cash on Delivery",
        createdAt: createdAt.toISOString(),
      },
    ],
    createdAt: createdAt.toISOString(),
    updatedAt: createdAt.toISOString(),
  };
}

async function loadOrders(
  where: string,
  params: unknown[],
): Promise<OrderRecord[]> {
  const sql = db();
  const orderRows = (await sql.query(
    `SELECT id, user_id, name, phone, address, city, state, pincode,
            payment_method, payment_status, status, tracking_number,
            cancel_reason, stock_returned, subtotal, discount, shipping,
            total, item_count, created_at, updated_at
     FROM orders
     WHERE ${where}
     ORDER BY created_at DESC, id DESC`,
    params,
  )) as OrderRow[];

  if (orderRows.length === 0) {
    return [];
  }

  const ids = orderRows.map((row) => row.id);
  const idsJson = JSON.stringify(ids);
  const itemRows = (await sql.query(
    `SELECT order_id, product_id, name, price, quantity, line_total
     FROM order_items
     WHERE order_id IN (SELECT jsonb_array_elements_text($1::jsonb))`,
    [idsJson],
  )) as OrderItemRow[];
  const historyRows = (await sql.query(
    `SELECT order_id, status, note, created_at
     FROM order_status_history
     WHERE order_id IN (SELECT jsonb_array_elements_text($1::jsonb))
     ORDER BY created_at ASC, id ASC`,
    [idsJson],
  )) as HistoryRow[];

  const itemsByOrder = new Map<string, OrderItemRecord[]>();
  for (const row of itemRows) {
    const list = itemsByOrder.get(row.order_id) ?? [];
    list.push({
      productId: row.product_id,
      name: row.name,
      price: row.price,
      quantity: row.quantity,
      lineTotal: row.line_total,
    });
    itemsByOrder.set(row.order_id, list);
  }

  const historyByOrder = new Map<string, OrderTimelineEntry[]>();
  for (const row of historyRows) {
    const list = historyByOrder.get(row.order_id) ?? [];
    list.push({
      status: row.status,
      note: row.note,
      createdAt: new Date(row.created_at).toISOString(),
    });
    historyByOrder.set(row.order_id, list);
  }

  return orderRows.map((row) =>
    toOrderRecord(
      row,
      itemsByOrder.get(row.id) ?? [],
      historyByOrder.get(row.id) ?? [
        { status: row.status, note: null, createdAt: new Date(row.created_at).toISOString() },
      ],
    ),
  );
}

export async function getOrders(userId: string): Promise<OrderRecord[]> {
  await ensureSchema();
  return loadOrders("user_id = $1", [userId]);
}

export async function getUserOrder(
  userId: string,
  orderId: string,
): Promise<OrderRecord | null> {
  await ensureSchema();
  const orders = await loadOrders("user_id = $1 AND id = $2", [userId, orderId]);
  return orders[0] ?? null;
}

/**
 * Customer cancel. Only allowed while the order is still "placed".
 * The single SQL statement cancels, logs history and returns stock atomically.
 */
export async function cancelOrderByCustomer(
  userId: string,
  orderId: string,
): Promise<OrderRecord> {
  await ensureSchema();
  const sql = db();
  const reason = "Cancelled by customer";
  const rows = (await sql.query(
    `WITH target AS (
       UPDATE orders
       SET status = 'cancelled', cancel_reason = $3, stock_returned = true,
           updated_at = now()
       WHERE id = $1 AND user_id = $2::uuid AND status = 'placed'
         AND stock_returned = false
       RETURNING id
     ),
     hist AS (
       INSERT INTO order_status_history (order_id, status, note)
       SELECT id, 'cancelled', $3 FROM target
     ),
     restock AS (
       UPDATE product_stock ps
       SET stock = ps.stock + x.qty, updated_at = now()
       FROM (
         SELECT oi.product_id, SUM(oi.quantity)::int AS qty
         FROM order_items oi
         JOIN target t ON t.id = oi.order_id
         GROUP BY oi.product_id
       ) x
       WHERE ps.product_id = x.product_id
     )
     SELECT (SELECT count(*) FROM target)::int AS updated`,
    [orderId, userId, reason],
  )) as { updated: number }[];

  if ((rows[0]?.updated ?? 0) === 0) {
    const existing = await getUserOrder(userId, orderId);
    if (!existing) {
      throw new ApiError(404, "Order not found.");
    }
    throw new ApiError(409, "This order can no longer be cancelled.");
  }

  const updated = await getUserOrder(userId, orderId);
  if (!updated) {
    throw new ApiError(404, "Order not found.");
  }
  return updated;
}

/* ---------- Admin order helpers ---------- */

export async function getAdminOrders(filters: {
  status?: string;
  payment?: string;
}): Promise<(OrderRecord & { customerEmail: string; customerName: string })[]> {
  await ensureSchema();
  const sql = db();
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`o.status = $${params.length}`);
  }
  if (filters.payment) {
    params.push(filters.payment);
    conditions.push(`o.payment_method = $${params.length}`);
  }
  const where = conditions.length > 0 ? conditions.join(" AND ") : "true";

  const orderRows = (await sql.query(
    `SELECT o.id, o.user_id, o.name, o.phone, o.address, o.city, o.state,
            o.pincode, o.payment_method, o.payment_status, o.status,
            o.tracking_number, o.cancel_reason, o.stock_returned, o.subtotal,
            o.discount, o.shipping, o.total, o.item_count, o.created_at,
            o.updated_at, u.email AS customer_email, u.name AS customer_name
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE ${where}
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT 200`,
    params,
  )) as (OrderRow & { customer_email: string; customer_name: string })[];

  if (orderRows.length === 0) {
    return [];
  }

  const idsJson = JSON.stringify(orderRows.map((row) => row.id));
  const itemRows = (await sql.query(
    `SELECT order_id, product_id, name, price, quantity, line_total
     FROM order_items
     WHERE order_id IN (SELECT jsonb_array_elements_text($1::jsonb))`,
    [idsJson],
  )) as OrderItemRow[];
  const historyRows = (await sql.query(
    `SELECT order_id, status, note, created_at
     FROM order_status_history
     WHERE order_id IN (SELECT jsonb_array_elements_text($1::jsonb))
     ORDER BY created_at ASC, id ASC`,
    [idsJson],
  )) as HistoryRow[];

  const itemsByOrder = new Map<string, OrderItemRecord[]>();
  for (const row of itemRows) {
    const list = itemsByOrder.get(row.order_id) ?? [];
    list.push({
      productId: row.product_id,
      name: row.name,
      price: row.price,
      quantity: row.quantity,
      lineTotal: row.line_total,
    });
    itemsByOrder.set(row.order_id, list);
  }
  const historyByOrder = new Map<string, OrderTimelineEntry[]>();
  for (const row of historyRows) {
    const list = historyByOrder.get(row.order_id) ?? [];
    list.push({
      status: row.status,
      note: row.note,
      createdAt: new Date(row.created_at).toISOString(),
    });
    historyByOrder.set(row.order_id, list);
  }

  return orderRows.map((row) => ({
    ...toOrderRecord(
      row,
      itemsByOrder.get(row.id) ?? [],
      historyByOrder.get(row.id) ?? [],
    ),
    customerEmail: row.customer_email,
    customerName: row.customer_name,
  }));
}

export async function getAdminOrder(
  orderId: string,
): Promise<
  (OrderRecord & {
    customerEmail: string;
    customerName: string;
    customerId: string;
  }) | null
> {
  await ensureSchema();
  const sql = db();
  const rows = (await sql.query(
    `SELECT o.id, o.user_id, o.name, o.phone, o.address, o.city, o.state,
            o.pincode, o.payment_method, o.payment_status, o.status,
            o.tracking_number, o.cancel_reason, o.stock_returned, o.subtotal,
            o.discount, o.shipping, o.total, o.item_count, o.created_at,
            o.updated_at, u.email AS customer_email, u.name AS customer_name
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.id = $1`,
    [orderId],
  )) as (OrderRow & { customer_email: string; customer_name: string })[];

  const row = rows[0];
  if (!row) {
    return null;
  }

  const itemRows = (await sql.query(
    `SELECT order_id, product_id, name, price, quantity, line_total
     FROM order_items WHERE order_id = $1`,
    [orderId],
  )) as OrderItemRow[];
  const historyRows = (await sql.query(
    `SELECT order_id, status, note, created_at
     FROM order_status_history WHERE order_id = $1
     ORDER BY created_at ASC, id ASC`,
    [orderId],
  )) as HistoryRow[];

  return {
    ...toOrderRecord(
      row,
      itemRows.map((item) => ({
        productId: item.product_id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        lineTotal: item.line_total,
      })),
      historyRows.map((entry) => ({
        status: entry.status,
        note: entry.note,
        createdAt: new Date(entry.created_at).toISOString(),
      })),
    ),
    customerEmail: row.customer_email,
    customerName: row.customer_name,
    customerId: row.user_id,
  };
}
