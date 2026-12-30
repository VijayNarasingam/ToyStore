import { describe, expect, it } from "vitest";
import {
  createOrderRef,
  firstInvalidFormField,
  isValidPincode,
  normalizeIndianPhone,
  PAYMENT_METHODS,
  validateCheckoutForm,
  type CheckoutFormValues,
} from "./checkout";
import { getCartSummary } from "./cart";
import { PRODUCTS } from "./products";

const valid: CheckoutFormValues = {
  name: "Ananya Sharma",
  phone: "+91 98765 43210",
  address: "Flat 4B, 12 MG Road",
  city: "Bengaluru",
  state: "Karnataka",
  pincode: "560001",
  paymentMethod: "cod",
};

describe("validateCheckoutForm", () => {
  it("accepts a complete checkout form with Cash on Delivery", () => {
    expect(validateCheckoutForm(valid)).toEqual({});
  });

  it("blocks UPI and Card with a coming soon message", () => {
    expect(validateCheckoutForm({ ...valid, paymentMethod: "upi" })).toEqual({
      paymentMethod: "UPI and Card payments are coming soon. Choose Cash on Delivery.",
    });
    expect(validateCheckoutForm({ ...valid, paymentMethod: "card" })).toEqual({
      paymentMethod: "UPI and Card payments are coming soon. Choose Cash on Delivery.",
    });
  });

  it("reports every empty field at once", () => {
    expect(
      validateCheckoutForm({
        name: "",
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
        paymentMethod: "",
      }),
    ).toEqual({
      name: "Enter your full name.",
      phone: "Enter a 10-digit mobile number.",
      address: "Enter your house number and street.",
      city: "Enter your city.",
      state: "Enter your state.",
      pincode: "Enter a 6-digit PIN code.",
      paymentMethod: "Choose a payment method.",
    });
  });

  it("keeps the Indian mobile validation and +91 handling", () => {
    expect(validateCheckoutForm({ ...valid, phone: "98765 43210" }).phone).toBeUndefined();
    expect(validateCheckoutForm({ ...valid, phone: "919876543210" }).phone).toBeUndefined();
    expect(validateCheckoutForm({ ...valid, phone: "5876543210" }).phone).toBe(
      "Enter a 10-digit mobile number.",
    );
    expect(validateCheckoutForm({ ...valid, phone: "98765" }).phone).toBe(
      "Enter a 10-digit mobile number.",
    );
  });

  it("rejects short address, city, state and bad PIN codes", () => {
    expect(validateCheckoutForm({ ...valid, address: "  a  " }).address).toBe(
      "Enter your house number and street.",
    );
    expect(validateCheckoutForm({ ...valid, city: " B " }).city).toBe(
      "Enter your city.",
    );
    expect(validateCheckoutForm({ ...valid, state: " K " }).state).toBe(
      "Enter your state.",
    );
    for (const pincode of ["56001", "5600011", "060001", "abcdef", ""]) {
      expect(validateCheckoutForm({ ...valid, pincode }).pincode).toBe(
        "Enter a 6-digit PIN code.",
      );
    }
  });

  it("rejects unknown payment methods", () => {
    expect(
      validateCheckoutForm({ ...valid, paymentMethod: "cash" as never }).paymentMethod,
    ).toBe("Choose a payment method.");
  });
});

describe("checkout helpers", () => {
  it("accepts only six-digit PIN codes that start at 1 to 9", () => {
    expect(isValidPincode("560001")).toBe(true);
    expect(isValidPincode("110001")).toBe(true);
    expect(isValidPincode("060001")).toBe(false);
    expect(isValidPincode("56000")).toBe(false);
    expect(isValidPincode("5600011")).toBe(false);
  });

  it("normalizes Indian phone numbers", () => {
    expect(normalizeIndianPhone("+91 98765 43210")).toBe("9876543210");
    expect(normalizeIndianPhone("919876543210")).toBe("9876543210");
    expect(normalizeIndianPhone("12345")).toBeNull();
  });

  it("lists the three payment methods and marks only Cash on Delivery as available", () => {
    expect(PAYMENT_METHODS.map((option) => option.id)).toEqual([
      "cod",
      "upi",
      "card",
    ]);
    expect(PAYMENT_METHODS.map((option) => option.available)).toEqual([
      true,
      false,
      false,
    ]);
  });

  it("returns the first invalid field in form order", () => {
    expect(firstInvalidFormField({})).toBeNull();
    expect(
      firstInvalidFormField({ paymentMethod: "x", pincode: "y", name: "z" }),
    ).toBe("name");
    expect(
      firstInvalidFormField({ paymentMethod: "x", city: "y" }),
    ).toBe("city");
    expect(firstInvalidFormField({ paymentMethod: "x" })).toBe("paymentMethod");
  });

  it("creates order references in the TB-XXXXXX format", () => {
    const refs = new Set(
      Array.from({ length: 20 }, () => createOrderRef()),
    );
    for (const ref of refs) {
      expect(ref).toMatch(/^TB-[A-Z0-9]{6}$/);
    }
    expect(refs.size).toBeGreaterThan(1);
  });
});

describe("checkout totals", () => {
  it("prices an order under ₹999 with flat shipping", () => {
    const summary = getCartSummary(
      [{ productId: "sunburst-delta-kite", quantity: 1 }],
      PRODUCTS,
    );

    expect(summary).toMatchObject({
      itemCount: 1,
      subtotal: 499,
      discount: 0,
      shipping: 79,
      total: 578,
    });
  });

  it("prices a bundle order with free shipping and 10% off", () => {
    const summary = getCartSummary(
      [
        { productId: "comet-crunch-racer", quantity: 1 },
        { productId: "cloudhop-bunny", quantity: 1 },
      ],
      PRODUCTS,
    );

    expect(summary.subtotal).toBe(2748);
    expect(summary.discount).toBe(275);
    expect(summary.shipping).toBe(0);
    expect(summary.total).toBe(2473);
  });

  it("matches the cart line totals used on the checkout page", () => {
    const cart = [
      { productId: "starlight-story-blocks", quantity: 2 },
      { productId: "picnic-panic", quantity: 1 },
    ];
    const summary = getCartSummary(cart, PRODUCTS);
    const lineTotal = 899 * 2 + 799;

    expect(summary.subtotal).toBe(lineTotal);
    expect(summary.total).toBe(lineTotal - summary.discount + summary.shipping);
  });
});
