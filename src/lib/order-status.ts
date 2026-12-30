export type OrderStatus =
  | "placed"
  | "accepted"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled"
  | "returned";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "placed",
  "accepted",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
  "returned",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  placed: "Placed",
  accepted: "Accepted",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
  returned: "Returned",
};

/** The normal delivery path, shown as a timeline to the customer. */
export const DELIVERY_FLOW: readonly OrderStatus[] = [
  "placed",
  "accepted",
  "packed",
  "shipped",
  "out_for_delivery",
  "delivered",
];

/** Statuses the owner may move an order to from its current status. */
export const OWNER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  placed: ["accepted", "cancelled"],
  accepted: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["out_for_delivery", "returned"],
  out_for_delivery: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export function isOrderStatus(value: string): value is OrderStatus {
  return (ORDER_STATUSES as readonly string[]).includes(value);
}

export function isStockReturningStatus(status: OrderStatus): boolean {
  return status === "cancelled" || status === "returned";
}

/** Customers may cancel only while the order is still at "placed". */
export function canCustomerCancel(status: OrderStatus): boolean {
  return status === "placed";
}

export function ownerNextStatuses(status: OrderStatus): readonly OrderStatus[] {
  return OWNER_TRANSITIONS[status];
}

export function canOwnerMove(from: OrderStatus, to: OrderStatus): boolean {
  return OWNER_TRANSITIONS[from].includes(to);
}

export function isFinalStatus(status: OrderStatus): boolean {
  return status === "delivered" || status === "cancelled" || status === "returned";
}
