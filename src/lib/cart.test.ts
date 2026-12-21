import { describe, expect, it } from "vitest";
import {
  addToCart,
  BUNDLE_THRESHOLD,
  clearCart,
  countItems,
  FREE_SHIPPING_THRESHOLD,
  getCartSummary,
  getMaxQuantity,
  MAX_ITEM_QUANTITY,
  removeFromCart,
  setQuantity,
  SHIPPING_FEE,
  type CartLine,
} from "./cart";

const catalog = [
  { id: "blocks", price: 899 },
  { id: "racer", price: 1999 },
  { id: "kite", price: 499 },
  { id: "bunny", price: 749 },
];

describe("addToCart", () => {
  it("adds a new toy with the requested quantity", () => {
    expect(addToCart([], "blocks", 2, 24)).toEqual([
      { productId: "blocks", quantity: 2 },
    ]);
  });

  it("merges repeat adds and keeps the original order", () => {
    const cart: CartLine[] = [{ productId: "kite", quantity: 1 }];
    const next = addToCart(cart, "blocks", 1, 24);
    const merged = addToCart(next, "kite", 2, 35);

    expect(merged).toEqual([
      { productId: "kite", quantity: 3 },
      { productId: "blocks", quantity: 1 },
    ]);
    expect(cart).toEqual([{ productId: "kite", quantity: 1 }]);
  });

  it("never goes above available stock", () => {
    expect(addToCart([], "microscope", 5, 3)).toEqual([
      { productId: "microscope", quantity: 3 },
    ]);
    expect(addToCart([{ productId: "microscope", quantity: 2 }], "microscope", 5, 3)).toEqual([
      { productId: "microscope", quantity: 3 },
    ]);
  });

  it("caps each toy at the per-order limit, even when stock is higher", () => {
    const next = addToCart([], "bunny", 99, 50);
    expect(next).toEqual([
      { productId: "bunny", quantity: MAX_ITEM_QUANTITY },
    ]);
  });

  it("ignores empty, out-of-stock and negative requests", () => {
    const cart: CartLine[] = [{ productId: "blocks", quantity: 1 }];

    expect(addToCart(cart, "kite", 0, 10)).toBe(cart);
    expect(addToCart(cart, "kite", 2, 0)).toBe(cart);
    expect(addToCart(cart, "kite", -2, 10)).toBe(cart);
    expect(cart).toEqual([{ productId: "blocks", quantity: 1 }]);
  });
});

describe("removeFromCart, setQuantity and clearCart", () => {
  it("removes only the requested toy", () => {
    const cart: CartLine[] = [
      { productId: "blocks", quantity: 1 },
      { productId: "racer", quantity: 2 },
    ];

    expect(removeFromCart(cart, "blocks")).toEqual([
      { productId: "racer", quantity: 2 },
    ]);
    expect(removeFromCart(cart, "missing")).toEqual(cart);
  });

  it("clamps quantities to stock and the per-order limit", () => {
    const cart: CartLine[] = [{ productId: "blocks", quantity: 2 }];

    expect(setQuantity(cart, "blocks", 4, 24)).toEqual([
      { productId: "blocks", quantity: 4 },
    ]);
    expect(setQuantity(cart, "blocks", 50, 3)).toEqual([
      { productId: "blocks", quantity: 3 },
    ]);
    expect(setQuantity(cart, "blocks", 99, 50)).toEqual([
      { productId: "blocks", quantity: MAX_ITEM_QUANTITY },
    ]);
  });

  it("removes a toy when its quantity drops to zero or below", () => {
    const cart: CartLine[] = [
      { productId: "blocks", quantity: 2 },
      { productId: "kite", quantity: 1 },
    ];

    expect(setQuantity(cart, "blocks", 0, 24)).toEqual([
      { productId: "kite", quantity: 1 },
    ]);
    expect(setQuantity(cart, "kite", -3, 35)).toEqual([
      { productId: "blocks", quantity: 2 },
    ]);
  });

  it("does not add a toy that is not already in the cart", () => {
    const cart: CartLine[] = [{ productId: "blocks", quantity: 1 }];
    expect(setQuantity(cart, "racer", 2, 18)).toBe(cart);
  });

  it("clears the whole cart", () => {
    expect(clearCart()).toEqual([]);
  });

  it("counts every unit across all lines", () => {
    expect(
      countItems([
        { productId: "blocks", quantity: 2 },
        { productId: "kite", quantity: 3 },
        { productId: "racer", quantity: 0 },
      ]),
    ).toBe(5);
    expect(countItems([])).toBe(0);
  });
});

describe("getCartSummary", () => {
  it("returns zero totals for an empty bag", () => {
    expect(getCartSummary([], catalog)).toEqual({
      itemCount: 0,
      subtotal: 0,
      discount: 0,
      shipping: 0,
      total: 0,
      amountToFreeShipping: FREE_SHIPPING_THRESHOLD,
      amountToBundle: BUNDLE_THRESHOLD,
    });
  });

  it("adds flat shipping below the free-shipping threshold", () => {
    const summary = getCartSummary([{ productId: "kite", quantity: 1 }], catalog);

    expect(summary.subtotal).toBe(499);
    expect(summary.shipping).toBe(SHIPPING_FEE);
    expect(summary.discount).toBe(0);
    expect(summary.total).toBe(499 + SHIPPING_FEE);
    expect(summary.amountToFreeShipping).toBe(500);
    expect(summary.amountToBundle).toBe(1001);
  });

  it("ships free from ₹999, with no bundle discount yet", () => {
    const summary = getCartSummary([{ productId: "blocks", quantity: 1 }], catalog);

    expect(summary.subtotal).toBe(899);
    expect(summary.shipping).toBe(SHIPPING_FEE);

    const freeShipping = getCartSummary([{ productId: "bunny", quantity: 2 }], catalog);

    expect(freeShipping.subtotal).toBe(1498);
    expect(freeShipping.shipping).toBe(0);
    expect(freeShipping.discount).toBe(0);
    expect(freeShipping.total).toBe(1498);
    expect(freeShipping.amountToFreeShipping).toBe(0);
    expect(freeShipping.amountToBundle).toBe(2);
  });

  it("takes 10% off toys at ₹1,500 or more and keeps shipping free", () => {
    const summary = getCartSummary(
      [
        { productId: "racer", quantity: 1 },
        { productId: "blocks", quantity: 1 },
      ],
      catalog,
    );

    expect(summary.itemCount).toBe(2);
    expect(summary.subtotal).toBe(2898);
    expect(summary.discount).toBe(290);
    expect(summary.shipping).toBe(0);
    expect(summary.total).toBe(2608);
    expect(summary.amountToBundle).toBe(0);
  });

  it("rounds the discount to whole rupees", () => {
    const summary = getCartSummary([{ productId: "blocks", quantity: 2 }], catalog);

    expect(summary.subtotal).toBe(1798);
    expect(summary.discount).toBe(180);
    expect(summary.total).toBe(1618);
  });

  it("ignores unknown products so stale lines never affect totals", () => {
    const summary = getCartSummary(
      [
        { productId: "blocks", quantity: 1 },
        { productId: "ghost-toy", quantity: 4 },
      ],
      catalog,
    );

    expect(summary.itemCount).toBe(1);
    expect(summary.subtotal).toBe(899);
    expect(summary.total).toBe(899 + SHIPPING_FEE);
  });
});

describe("getMaxQuantity", () => {
  it("uses the smaller of stock and the per-order limit", () => {
    expect(getMaxQuantity(3)).toBe(3);
    expect(getMaxQuantity(31)).toBe(MAX_ITEM_QUANTITY);
    expect(getMaxQuantity(0)).toBe(0);
    expect(getMaxQuantity(-4)).toBe(0);
  });
});
