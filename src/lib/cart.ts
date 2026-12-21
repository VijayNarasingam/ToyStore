import type { Product } from "./products";

export const MAX_ITEM_QUANTITY = 10;
export const FREE_SHIPPING_THRESHOLD = 999;
export const SHIPPING_FEE = 79;
export const BUNDLE_THRESHOLD = 1500;
export const BUNDLE_DISCOUNT_RATE = 0.1;

export interface CartLine {
  productId: string;
  quantity: number;
}

export interface CartSummary {
  itemCount: number;
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  amountToFreeShipping: number;
  amountToBundle: number;
}

type CartProduct = Pick<Product, "id" | "price">;

/** The most a shopper can order of one toy. */
export function getMaxQuantity(stock: number): number {
  return Math.max(0, Math.min(Math.floor(stock), MAX_ITEM_QUANTITY));
}

export function addToCart(
  cart: CartLine[],
  productId: string,
  quantity = 1,
  available = MAX_ITEM_QUANTITY,
): CartLine[] {
  const requested = Math.floor(quantity);
  const limit = getMaxQuantity(available);

  if (requested <= 0 || limit <= 0) {
    return cart;
  }

  const existing = cart.find((line) => line.productId === productId);

  if (!existing) {
    return [
      ...cart,
      { productId, quantity: Math.min(requested, limit) },
    ];
  }

  return cart.map((line) =>
    line.productId === productId
      ? { ...line, quantity: Math.min(limit, line.quantity + requested) }
      : line,
  );
}

export function removeFromCart(cart: CartLine[], productId: string): CartLine[] {
  return cart.filter((line) => line.productId !== productId);
}

export function setQuantity(
  cart: CartLine[],
  productId: string,
  quantity: number,
  available = MAX_ITEM_QUANTITY,
): CartLine[] {
  const limit = getMaxQuantity(available);
  const nextQuantity = Math.min(Math.floor(quantity), limit);

  if (nextQuantity <= 0 || limit <= 0) {
    return removeFromCart(cart, productId);
  }

  const existing = cart.find((line) => line.productId === productId);
  if (!existing) {
    return cart;
  }

  return cart.map((line) =>
    line.productId === productId ? { ...line, quantity: nextQuantity } : line,
  );
}

export function clearCart(): CartLine[] {
  return [];
}

export function countItems(cart: CartLine[]): number {
  return cart.reduce(
    (total, line) =>
      line.quantity > 0 ? total + Math.floor(line.quantity) : total,
    0,
  );
}

/**
 * Prices a bag in whole rupees.
 * - Orders of ₹999 or more ship free; smaller orders pay a flat ₹79.
 * - Orders of ₹1,500 or more get 10% off the toys automatically.
 */
export function getCartSummary(
  cart: CartLine[],
  products: readonly CartProduct[],
): CartSummary {
  const prices = new Map(products.map((product) => [product.id, product.price]));

  let itemCount = 0;
  let subtotal = 0;

  for (const line of cart) {
    const price = prices.get(line.productId);
    const quantity = Math.floor(line.quantity);

    if (price === undefined || quantity <= 0) {
      continue;
    }

    itemCount += quantity;
    subtotal += price * quantity;
  }

  const discount =
    subtotal >= BUNDLE_THRESHOLD
      ? Math.round(subtotal * BUNDLE_DISCOUNT_RATE)
      : 0;
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;

  return {
    itemCount,
    subtotal,
    discount,
    shipping,
    total: subtotal - discount + shipping,
    amountToFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal),
    amountToBundle: Math.max(0, BUNDLE_THRESHOLD - subtotal),
  };
}
