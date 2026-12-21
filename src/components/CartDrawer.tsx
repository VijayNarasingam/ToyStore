"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import type { Product } from "@/lib/products";
import { formatINR, getCategory } from "@/lib/products";
import {
  BUNDLE_THRESHOLD,
  getMaxQuantity,
  type CartLine,
  type CartSummary,
} from "@/lib/cart";
import {
  firstInvalidField,
  validateCheckout,
  type CheckoutErrors,
  type CheckoutValues,
} from "@/lib/checkout";
import { ProductArt } from "./ProductArt";

type Step = "bag" | "checkout" | "success";

interface OrderSnapshot {
  id: string;
  name: string;
  itemCount: number;
  total: number;
  items: { name: string; quantity: number }[];
}

function createOrderId(): string {
  const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TB-${suffix}`;
}

interface CartDrawerProps {
  cart: CartLine[];
  products: readonly Product[];
  summary: CartSummary;
  onClose: () => void;
  onChangeQuantity: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
  onClearCart: () => void;
  onShopAll: () => void;
}

export default function CartDrawer({
  cart,
  products,
  summary,
  onClose,
  onChangeQuantity,
  onRemove,
  onClearCart,
  onShopAll,
}: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [step, setStep] = useState<Step>("bag");
  const [order, setOrder] = useState<OrderSnapshot | null>(null);
  const [form, setForm] = useState<CheckoutValues>({
    name: "",
    phone: "",
    address: "",
  });
  const [errors, setErrors] = useState<CheckoutErrors>({});

  const lines = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    return product ? [{ product, quantity: line.quantity }] : [];
  });

  const itemLabel = summary.itemCount === 1 ? "item" : "items";

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;

    if (dialog && !dialog.open) {
      dialog.showModal();
      document.body.style.overflow = "hidden";
    }

    return () => {
      // Restore scrolling only. The browser removes a modal dialog from the top
      // layer when React removes it, so closing here would break Strict Mode.
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    titleRef.current?.focus();
  }, [step]);

  const requestClose = () => {
    dialogRef.current?.close();
  };

  const backToBag = () => {
    setErrors({});
    setStep("bag");
  };

  const updateField = (field: keyof CheckoutValues, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    );
  };

  const handlePlaceOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateCheckout(form);
    setErrors(nextErrors);

    const firstInvalid = firstInvalidField(nextErrors);
    if (firstInvalid) {
      document.getElementById(`checkout-${firstInvalid}`)?.focus();
      return;
    }

    const snapshot: OrderSnapshot = {
      id: createOrderId(),
      name: form.name.trim(),
      itemCount: summary.itemCount,
      total: summary.total,
      items: lines.map(({ product, quantity }) => ({
        name: product.name,
        quantity,
      })),
    };

    setOrder(snapshot);
    onClearCart();
    setStep("success");
  };

  let nudge: { text: string; unlocked: boolean; progress: number } | null = null;
  if (summary.subtotal > 0) {
    const progress = Math.min(
      100,
      Math.round((summary.subtotal / BUNDLE_THRESHOLD) * 100),
    );

    if (summary.amountToBundle === 0) {
      nudge = {
        text: "Bundle saving unlocked: 10% off your toys.",
        unlocked: true,
        progress: 100,
      };
    } else if (summary.amountToFreeShipping > 0) {
      nudge = {
        text: `Add ${formatINR(summary.amountToFreeShipping)} more for free shipping.`,
        unlocked: false,
        progress,
      };
    } else {
      nudge = {
        text: `Free shipping unlocked. Add ${formatINR(summary.amountToBundle)} more to save 10%.`,
        unlocked: false,
        progress,
      };
    }
  }

  const heading =
    step === "bag" ? "Your bag" : step === "checkout" ? "Checkout" : "Order confirmed";
  const stepLabel =
    step === "bag"
      ? `${summary.itemCount} ${itemLabel} inside`
      : step === "checkout"
        ? "One last step"
        : (order?.id ?? "ToyBox");

  const inputClass = (field: keyof CheckoutValues) =>
    `field-input ${errors[field] ? "has-error" : ""}`;

  return (
    <dialog
      ref={dialogRef}
      className="cart-dialog"
      aria-labelledby="cart-drawer-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          requestClose();
        }
      }}
    >
      <div className="flex items-start justify-between gap-4 border-b-2 border-ink px-5 pb-5 pt-6 sm:px-7">
        <div>
          <p className="eyebrow text-ink/50">{stepLabel}</p>
          <h2
            id="cart-drawer-title"
            ref={titleRef}
            tabIndex={-1}
            className="mt-1 font-display text-[2rem] font-extrabold leading-none tracking-[-0.045em] focus:outline-none"
          >
            {heading}
          </h2>
        </div>
        <button
          type="button"
          className="icon-btn shrink-0 bg-cream"
          aria-label="Close bag"
          onClick={requestClose}
        >
          <X size={20} aria-hidden="true" />
        </button>
      </div>

      {step === "bag" && lines.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-7 py-12 text-center">
          <div className="grid h-28 w-28 place-items-center rounded-[36px] border-2 border-ink bg-sun shadow-[5px_5px_0_var(--ink)]">
            <ShoppingBag size={48} aria-hidden="true" />
          </div>
          <h3 className="mt-7 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
            Nothing in here yet.
          </h3>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink/65">
            Your bag is waiting for something fun. Start with a bestseller or
            browse the whole toy box.
          </p>
          <button
            type="button"
            className="btn btn-primary mt-7"
            onClick={() => {
              requestClose();
              onShopAll();
            }}
          >
            Browse toys
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </div>
      )}

      {step === "bag" && lines.length > 0 && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 overflow-y-auto px-5 sm:px-7">
            {nudge && (
              <div
                className={`mt-5 rounded-2xl border-2 border-ink px-4 py-3.5 ${
                  nudge.unlocked ? "bg-mint/60" : "bg-sun/35"
                }`}
              >
                <p className="flex items-start gap-2 text-sm font-semibold leading-snug">
                  {nudge.unlocked ? (
                    <Sparkles size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
                  ) : (
                    <Truck size={17} aria-hidden="true" className="mt-0.5 shrink-0" />
                  )}
                  {nudge.text}
                </p>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-ink/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      nudge.unlocked ? "bg-cobalt" : "bg-coral"
                    }`}
                    style={{ width: `${nudge.progress}%` }}
                  />
                </div>
              </div>
            )}

            <ul className="divide-y-2 divide-ink/10">
              {lines.map(({ product, quantity }) => {
                const limit = getMaxQuantity(product.stock);
                return (
                  <li key={product.id} className="flex gap-3.5 py-4">
                    <div
                      className="flex h-[86px] w-[86px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-ink p-1.5"
                      style={{ backgroundColor: product.tint }}
                      aria-hidden="true"
                    >
                      <ProductArt kind={product.art} className="h-auto w-full" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-display text-[1.06rem] font-bold leading-tight tracking-[-0.025em]">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-ink/55">
                            {getCategory(product.category).name} · {formatINR(product.price)} each
                          </p>
                        </div>
                        <p className="shrink-0 font-mono text-sm font-bold">
                          {formatINR(product.price * quantity)}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div
                          className="qty-stepper"
                          role="group"
                          aria-label={`Quantity for ${product.name}`}
                        >
                          <button
                            type="button"
                            aria-label={`Decrease quantity of ${product.name}`}
                            disabled={quantity <= 1}
                            onClick={() => onChangeQuantity(product.id, quantity - 1)}
                          >
                            <Minus size={14} aria-hidden="true" />
                          </button>
                          <span aria-live="polite">{quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase quantity of ${product.name}`}
                            disabled={quantity >= limit}
                            onClick={() => onChangeQuantity(product.id, quantity + 1)}
                          >
                            <Plus size={14} aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-ink/55 transition-colors hover:text-coral"
                          aria-label={`Remove ${product.name} from bag`}
                          onClick={() => onRemove(product.id)}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="border-t-2 border-ink bg-cream px-5 py-5 sm:px-7">
            <div className="flex items-center justify-between text-sm">
              <span className="text-ink/65">Subtotal</span>
              <span className="font-mono font-bold">{formatINR(summary.subtotal)}</span>
            </div>

            {summary.discount > 0 && (
              <div className="mt-2 flex items-center justify-between text-sm text-cobalt">
                <span className="font-semibold">Bundle saving (10%)</span>
                <span className="font-mono font-bold">
                  −{formatINR(summary.discount)}
                </span>
              </div>
            )}

            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-ink/65">Delivery</span>
              <span className="font-mono font-bold">
                {summary.shipping === 0 ? "Free" : formatINR(summary.shipping)}
              </span>
            </div>

            <div className="mt-4 flex items-end justify-between border-t-2 border-dashed border-ink/25 pt-4">
              <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Total
              </span>
              <span className="font-mono text-2xl font-bold tracking-[-0.05em]">
                {formatINR(summary.total)}
              </span>
            </div>

            <button
              type="button"
              className="btn btn-primary mt-4 w-full"
              onClick={() => setStep("checkout")}
            >
              Go to checkout
              <ArrowRight size={18} aria-hidden="true" />
            </button>
            <p className="mt-2.5 text-center text-xs text-ink/50">
              Demo checkout. No payment is taken.
            </p>
          </div>
        </div>
      )}

      {step === "checkout" && (
        <form
          className="flex min-h-0 flex-1 flex-col"
          onSubmit={handlePlaceOrder}
          noValidate
        >
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-full px-1 py-1 text-sm font-bold underline decoration-2 underline-offset-4 transition-colors hover:text-cobalt"
              onClick={backToBag}
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back to bag
            </button>

            <div className="mt-5 rounded-2xl border-2 border-ink bg-sun/35 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-bold">
                  {summary.itemCount} {itemLabel} in your bag
                </p>
                <button
                  type="button"
                  className="text-xs font-bold underline underline-offset-2"
                  onClick={backToBag}
                >
                  Edit
                </button>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/65">
                {lines
                  .map(({ product, quantity }) => `${quantity} × ${product.name}`)
                  .join(", ")}
              </p>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <label htmlFor="checkout-name" className="field-label">
                  Full name
                </label>
                <input
                  id="checkout-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  className={inputClass("name")}
                  placeholder="Ananya Sharma"
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  aria-invalid={errors.name ? true : undefined}
                  aria-describedby={errors.name ? "checkout-name-error" : undefined}
                />
                {errors.name && (
                  <p id="checkout-name-error" className="field-error">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-phone" className="field-label">
                  Phone number
                </label>
                <input
                  id="checkout-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={16}
                  className={inputClass("phone")}
                  placeholder="98765 43210"
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  aria-invalid={errors.phone ? true : undefined}
                  aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
                />
                {errors.phone && (
                  <p id="checkout-phone-error" className="field-error">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-address" className="field-label">
                  Delivery address
                </label>
                <textarea
                  id="checkout-address"
                  name="address"
                  rows={3}
                  autoComplete="street-address"
                  className={inputClass("address")}
                  placeholder="Flat, street, area, city, PIN code"
                  value={form.address}
                  onChange={(event) => updateField("address", event.target.value)}
                  aria-invalid={errors.address ? true : undefined}
                  aria-describedby={errors.address ? "checkout-address-error" : undefined}
                />
                {errors.address && (
                  <p id="checkout-address-error" className="field-error">
                    {errors.address}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-5 flex items-start gap-2 text-xs leading-relaxed text-ink/55">
              <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              This is a demo checkout. No payment is taken and nothing will be
              shipped.
            </p>
          </div>

          <div className="border-t-2 border-ink bg-cream px-5 py-4 sm:px-7">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-semibold text-ink/60">
                Total ({summary.itemCount} {itemLabel})
              </span>
              <span className="font-mono text-xl font-bold tracking-[-0.04em]">
                {formatINR(summary.total)}
              </span>
            </div>
            <button type="submit" className="btn btn-primary w-full">
              Place order · {formatINR(summary.total)}
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {step === "success" && order && (
        <div className="flex flex-1 flex-col overflow-y-auto px-6 py-8 sm:px-8">
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <div className="success-burst">
              <Check size={46} strokeWidth={3} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-7 text-ink/50">Order {order.id}</p>
            <h3 className="mt-2 font-display text-[2.35rem] font-extrabold leading-[0.95] tracking-[-0.045em]">
              Your toys are booked!
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/65">
              Thanks, {order.name.split(" ")[0]}. We have your order details.
              This is a demo, so no payment was taken and nothing will ship.
            </p>

            <div className="mt-6 w-full rounded-2xl border-2 border-ink bg-cream p-4 text-left">
              <ul className="space-y-2">
                {order.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    <span className="font-medium">
                      <span className="font-mono text-xs font-bold text-ink/50">
                        {item.quantity}×
                      </span>{" "}
                      {item.name}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex items-center justify-between border-t-2 border-dashed border-ink/20 pt-3">
                <span className="text-sm font-semibold text-ink/60">
                  {order.itemCount} {order.itemCount === 1 ? "item" : "items"} · Total
                </span>
                <span className="font-mono text-lg font-bold">
                  {formatINR(order.total)}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary mt-6 w-full"
              onClick={() => {
                requestClose();
                onShopAll();
              }}
            >
              Keep browsing
              <ArrowRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
