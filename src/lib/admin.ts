import { db, ensureSchema } from "./db";
import { ApiError } from "./api";
import type { SessionUser } from "./auth";
import { PRODUCTS } from "./products";
import { formatINR } from "./products";
import {
  canOwnerMove,
  ORDER_STATUS_LABELS,
  isOrderStatus,
  isStockReturningStatus,
  type OrderStatus,
} from "./order-status";
import { getAdminOrder, getStockMap } from "./store-data";
import type { OrderRecord } from "./store-data";

export interface AdminAuditEntry {
  id: number;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, unknown>;
  createdAt: string;
}

export async function logAdminAction(
  actor: SessionUser,
  action: string,
  targetType: string,
  targetId: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  await ensureSchema();
  await db().query(
    `INSERT INTO admin_audit_log
       (actor_id, actor_email, action, target_type, target_id, details)
     VALUES ($1::uuid, $2, $3, $4, $5, $6::jsonb)`,
    [
      actor.id,
      actor.email,
      action,
      targetType,
      targetId,
      JSON.stringify(details),
    ],
  );
}

export async function listAuditLog(limit = 50): Promise<AdminAuditEntry[]> {
  await ensureSchema();
  const rows = (await db().query(
    `SELECT id, actor_email, action, target_type, target_id, details, created_at
     FROM admin_audit_log
     ORDER BY created_at DESC, id DESC
     LIMIT $1`,
    [limit],
  )) as {
    id: number;
    actor_email: string;
    action: string;
    target_type: string;
    target_id: string;
    details: Record<string, unknown>;
    created_at: string;
  }[];
  return rows.map((row) => ({
    id: row.id,
    actorEmail: row.actor_email,
    action: row.action,
    targetType: row.target_type,
    targetId: row.target_id,
    details: row.details ?? {},
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export interface DashboardStats {
  todayOrders: number;
  todaySales: number;
  todaySalesLabel: string;
  pendingCount: number;
  totalOrders: number;
  totalSales: number;
  totalSalesLabel: string;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await ensureSchema();
  const rows = (await db().query(
    `SELECT
       COUNT(*) FILTER (
         WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date
             = (now() AT TIME ZONE 'Asia/Kolkata')::date
       )::int AS today_orders,
       COALESCE(SUM(total) FILTER (
         WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date
             = (now() AT TIME ZONE 'Asia/Kolkata')::date
           AND status NOT IN ('cancelled', 'returned')
       ), 0)::int AS today_sales,
       COUNT(*) FILTER (WHERE status = 'placed')::int AS pending_count,
       COUNT(*)::int AS total_orders,
       COALESCE(SUM(total) FILTER (
         WHERE status NOT IN ('cancelled', 'returned')
       ), 0)::int AS total_sales
     FROM orders`,
  )) as {
    today_orders: number;
    today_sales: number;
    pending_count: number;
    total_orders: number;
    total_sales: number;
  }[];
  const row = rows[0];
  return {
    todayOrders: row?.today_orders ?? 0,
    todaySales: row?.today_sales ?? 0,
    todaySalesLabel: formatINR(row?.today_sales ?? 0),
    pendingCount: row?.pending_count ?? 0,
    totalOrders: row?.total_orders ?? 0,
    totalSales: row?.total_sales ?? 0,
    totalSalesLabel: formatINR(row?.total_sales ?? 0),
  };
}

export interface AdminOrderResult {
  order: OrderRecord;
}

/**
 * Applies an owner action to an order using one atomic SQL statement. Stock is
 * returned once when an order becomes "cancelled" or "returned".
 */
async function applyOrderStatus(
  actor: SessionUser,
  orderId: string,
  action: "accept" | "reject" | "status" | "tracking",
  targetStatus?: OrderStatus,
  note?: string,
): Promise<AdminOrderResult> {
  await ensureSchema();
  const before = await getAdminOrder(orderId);
  if (!before) {
    throw new ApiError(404, "Order not found.");
  }

  const sql = db();

  if (action === "tracking") {
    const next = note ?? "";
    await sql.query(
      `UPDATE orders SET tracking_number = $2, updated_at = now() WHERE id = $1`,
      [orderId, next],
    );
    await logAdminAction(actor, "order.tracking", "order", orderId, {
      trackingNumber: next,
    });
    const updated = await getAdminOrder(orderId);
    if (!updated) {
      throw new ApiError(404, "Order not found.");
    }
    return { order: updated };
  }

  const nextStatus = targetStatus as OrderStatus;
  if (!isOrderStatus(nextStatus)) {
    throw new ApiError(400, "Choose a valid order status.");
  }
  if (!canOwnerMove(before.status, nextStatus)) {
    throw new ApiError(
      409,
      `Cannot move an order from ${ORDER_STATUS_LABELS[before.status]} to ${ORDER_STATUS_LABELS[nextStatus]}.`,
    );
  }
  if (nextStatus === "cancelled" && !note) {
    throw new ApiError(400, "Enter a short reason for cancelling the order.");
  }

  const historyNote =
    note ||
    (action === "accept"
      ? "Order accepted by ToyBox"
      : `Status changed to ${ORDER_STATUS_LABELS[nextStatus]}`);

  const returnsStock = isStockReturningStatus(nextStatus);
  const rows = (await sql.query(
    `WITH current AS (
       SELECT id, stock_returned FROM orders WHERE id = $1
     ),
     target AS (
       UPDATE orders o
       SET status = $2,
           updated_at = now(),
           stock_returned = (o.stock_returned OR $3::boolean),
           cancel_reason = CASE WHEN $2 = 'cancelled'
             THEN COALESCE($4, o.cancel_reason) ELSE o.cancel_reason END
       WHERE o.id = $1 AND o.status = $5
       RETURNING o.id
     ),
     hist AS (
       INSERT INTO order_status_history (order_id, status, note)
       SELECT id, $2, $4 FROM target
     ),
     restock AS (
       UPDATE product_stock ps
       SET stock = ps.stock + x.qty, updated_at = now()
       FROM (
         SELECT oi.product_id, SUM(oi.quantity)::int AS qty
         FROM order_items oi
         JOIN target t ON t.id = oi.order_id
         JOIN current c ON c.id = oi.order_id
         WHERE $3::boolean AND c.stock_returned = false
         GROUP BY oi.product_id
       ) x
       WHERE ps.product_id = x.product_id
     )
     SELECT (SELECT count(*) FROM target)::int AS updated`,
    [orderId, nextStatus, returnsStock, historyNote, before.status],
  )) as { updated: number }[];

  if ((rows[0]?.updated ?? 0) === 0) {
    throw new ApiError(409, "This order changed. Reload and try again.");
  }

  const auditAction =
    action === "accept"
      ? "order.accept"
      : action === "reject"
        ? "order.reject"
        : "order.status";
  await logAdminAction(actor, auditAction, "order", orderId, {
    from: before.status,
    to: nextStatus,
    note: historyNote,
  });

  const updated = await getAdminOrder(orderId);
  if (!updated) {
    throw new ApiError(404, "Order not found.");
  }
  return { order: updated };
}

export function acceptOrder(actor: SessionUser, orderId: string) {
  return applyOrderStatus(actor, orderId, "accept", "accepted");
}

export function rejectOrder(actor: SessionUser, orderId: string, reason: string) {
  return applyOrderStatus(actor, orderId, "reject", "cancelled", reason);
}

export function setOrderStatus(
  actor: SessionUser,
  orderId: string,
  status: string,
  note?: string,
) {
  if (!isOrderStatus(status)) {
    throw new ApiError(400, "Choose a valid order status.");
  }
  return applyOrderStatus(actor, orderId, "status", status, note);
}

export function setTrackingNumber(
  actor: SessionUser,
  orderId: string,
  trackingNumber: string,
) {
  return applyOrderStatus(actor, orderId, "tracking", undefined, trackingNumber);
}

export interface StockItem {
  productId: string;
  name: string;
  category: string;
  price: number;
  stock: number;
}

export async function listStock(): Promise<StockItem[]> {
  await ensureSchema();
  const stockMap = await getStockMap();
  return PRODUCTS.map((product) => ({
    productId: product.id,
    name: product.name,
    category: product.category,
    price: product.price,
    stock: stockMap[product.id] ?? product.stock,
  }));
}

export async function updateProductStock(
  actor: SessionUser,
  productId: string,
  stock: number,
): Promise<{ productId: string; stock: number }> {
  await ensureSchema();
  const product = PRODUCTS.find((entry) => entry.id === productId);
  if (!product) {
    throw new ApiError(404, "Product not found.");
  }
  const before = await db().query(
    "SELECT stock FROM product_stock WHERE product_id = $1",
    [productId],
  ) as { stock: number }[];
  await db().query(
    `INSERT INTO product_stock (product_id, stock, updated_at)
     VALUES ($1, $2, now())
     ON CONFLICT (product_id) DO UPDATE SET stock = $2, updated_at = now()`,
    [productId, stock],
  );
  await logAdminAction(actor, "stock.update", "product", productId, {
    name: product.name,
    from: before[0]?.stock ?? null,
    to: stock,
  });
  return { productId, stock };
}

export interface CustomerRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
  orderCount: number;
  totalSpent: number;
  totalSpentLabel: string;
}

export async function listCustomers(): Promise<CustomerRow[]> {
  await ensureSchema();
  const rows = (await db().query(
    `SELECT u.id, u.name, u.email, u.role, u.created_at,
            COUNT(o.id)::int AS order_count,
            COALESCE(SUM(o.total) FILTER (
              WHERE o.status NOT IN ('cancelled', 'returned')
            ), 0)::int AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE u.role = 'customer'
     GROUP BY u.id
     ORDER BY u.created_at DESC
     LIMIT 500`,
  )) as {
    id: string;
    name: string;
    email: string;
    role: string;
    created_at: string;
    order_count: number;
    total_spent: number;
  }[];
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: new Date(row.created_at).toISOString(),
    orderCount: row.order_count,
    totalSpent: row.total_spent,
    totalSpentLabel: formatINR(row.total_spent),
  }));
}
