import { z } from "zod";
import { PRODUCTS } from "./products";
import { getMaxQuantity, MAX_ITEM_QUANTITY } from "./cart";

const PRODUCT_IDS = new Set(PRODUCTS.map((product) => product.id));

export const signupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter your name (at least 2 characters).")
    .max(80, "Name is too long."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(254, "Email is too long."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
});

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(254, "Email is too long."),
  password: z.string().min(1, "Enter your password.").max(72, "Password is too long."),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(MAX_ITEM_QUANTITY),
});

export const cartSchema = z.object({
  items: z.array(cartItemSchema).max(100, "Too many items."),
});

export const wishlistSchema = z.object({
  productIds: z.array(z.string().min(1)).max(100, "Too many items."),
});

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name.").max(120),
  phone: z.string().trim().min(1, "Enter a 10-digit mobile number.").max(20),
  address: z.string().trim().min(5, "Enter your house number and street.").max(300),
  city: z.string().trim().min(2, "Enter your city.").max(100),
  state: z.string().trim().min(2, "Enter your state.").max(100),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a 6-digit PIN code."),
  paymentMethod: z
    .enum(["cod", "upi", "card"], { message: "Choose a payment method." })
    .refine((value) => value === "cod", {
      message:
        "UPI and Card payments are coming soon. Choose Cash on Delivery.",
    }),
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(254, "Email is too long."),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(20, "This reset link is not valid.").max(200),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
});

export const adminOrderActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("accept") }),
  z.object({
    action: z.literal("reject"),
    reason: z
      .string()
      .trim()
      .min(3, "Enter a short reason for rejecting the order.")
      .max(300, "Reason is too long."),
  }),
  z.object({
    action: z.literal("status"),
    status: z.string().min(1, "Choose a status."),
    note: z.string().trim().max(300, "Note is too long.").optional(),
  }),
  z.object({
    action: z.literal("tracking"),
    trackingNumber: z
      .string()
      .trim()
      .min(1, "Enter a tracking number.")
      .max(80, "Tracking number is too long."),
  }),
]);

export const adminStockSchema = z.object({
  productId: z.string().min(1),
  stock: z
    .number({ message: "Enter a whole number." })
    .int("Enter a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(100000, "Stock is too large."),
});

export function firstZodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}

/**
 * Cleans cart lines against the real catalog and stock. Unknown products are
 * dropped and quantities are clamped to the per-order limit.
 */
export function normalizeCartItems(
  items: { productId: string; quantity: number }[],
): { productId: string; quantity: number }[] {
  const merged = new Map<string, number>();

  for (const item of items) {
    const product = PRODUCTS.find((entry) => entry.id === item.productId);
    if (!product) {
      continue;
    }
    const limit = getMaxQuantity(product.stock);
    if (limit <= 0) {
      continue;
    }
    const next = Math.min(limit, (merged.get(product.id) ?? 0) + item.quantity);
    merged.set(product.id, next);
  }

  return Array.from(merged, ([productId, quantity]) => ({ productId, quantity }));
}

export function normalizeWishlist(productIds: string[]): string[] {
  const unique: string[] = [];
  for (const id of productIds) {
    if (PRODUCT_IDS.has(id) && !unique.includes(id)) {
      unique.push(id);
    }
  }
  return unique;
}

