import { db, ensureSchema } from "./db";
import { ApiError } from "./api";
import { PRODUCTS } from "./products";
import {
  getCartSummary,
  type CartLine,
  type CartSummary,
} from "./cart";
import { createOrderRef, type PaymentMethod } from "./checkout";
import { normalizeCartItems, normalizeWishlist } from "./validation";

export type CartItems = CartLine[];

export interface OrderItemRecord {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  lineTotal: number;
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
  items: OrderItemRecord[];
  summary: CartSummary;
  createdAt: string;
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

interface OrderRow {
  id: string;
  user_id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: PaymentMethod;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  item_count: number;
  created_at: string;
}

interface OrderItemRow {
  order_id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  line_total: number;
}

function toOrderRecord(
  row: OrderRow,
  items: OrderItemRecord[],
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
    createdAt: new Date(row.created_at).toISOString(),
  };
}

function isUniqueViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    (error as { code?: string }).code === "23505"
  );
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

  // Totals were calculated from the catalog above, never from client data.
  const sql = db();

  let orderId: string | null = null;

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const id = createOrderRef();
    try {
      await sql.transaction([
        sql`INSERT INTO orders (
              id, user_id, name, phone, address, city, state, pincode,
              payment_method, subtotal, discount, shipping, total, item_count
            ) VALUES (
              ${id}, ${userId}::uuid, ${input.name}, ${input.phone},
              ${input.address}, ${input.city}, ${input.state}, ${input.pincode},
              ${input.paymentMethod}, ${summary.subtotal}, ${summary.discount},
              ${summary.shipping}, ${summary.total}, ${summary.itemCount}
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
            FROM jsonb_array_elements(${JSON.stringify(items)}::jsonb) AS t(item)`,
        sql`DELETE FROM cart_items WHERE user_id = ${userId}::uuid`,
      ]);
      orderId = id;
      break;
    } catch (error) {
      if (!isUniqueViolation(error) || attempt === 4) {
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
    items,
    summary,
    createdAt: new Date().toISOString(),
  };
}

export async function getOrders(userId: string): Promise<OrderRecord[]> {
  await ensureSchema();
  const sql = db();
  const orderRows = (await sql.query(
    `SELECT id, user_id, name, phone, address, city, state, pincode,
            payment_method, subtotal, discount, shipping, total, item_count,
            created_at
     FROM orders
     WHERE user_id = $1
     ORDER BY created_at DESC, id DESC`,
    [userId],
  )) as OrderRow[];

  if (orderRows.length === 0) {
    return [];
  }

  const ids = orderRows.map((row) => row.id);
  const itemRows = (await sql.query(
    `SELECT order_id, product_id, name, price, quantity, line_total
     FROM order_items
     WHERE order_id IN (
       SELECT jsonb_array_elements_text($1::jsonb)
     )`,
    [JSON.stringify(ids)],
  )) as OrderItemRow[];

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

  return orderRows.map((row) => toOrderRecord(row, itemsByOrder.get(row.id) ?? []));
}
