"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { formatINR, getCategory } from "@/lib/products";
import type { CartSummary } from "@/lib/cart";
import {
  DEFAULT_PAYMENT_METHOD,
  firstInvalidFormField,
  PAYMENT_METHODS,
  validateCheckoutForm,
  type CheckoutFormErrors,
  type CheckoutFormValues,
  type PaymentMethod,
} from "@/lib/checkout";
import { useStore } from "./StoreProvider";
import ProductImage from "./ProductImage";

interface OrderItem {
  name: string;
  quantity: number;
  lineTotal: number;
}

interface OrderSnapshot {
  id: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  summary: CartSummary;
}

const EMPTY_FORM: CheckoutFormValues = {
  name: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  paymentMethod: DEFAULT_PAYMENT_METHOD,
};

export default function CheckoutClient() {
  const {
    products,
    refreshStock,
    cart,
    cartSummary,
    clearAll,
    user,
    authReady,
    flushCart,
  } = useStore();
  const [form, setForm] = useState<CheckoutFormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [order, setOrder] = useState<OrderSnapshot | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const lines = cart.flatMap((line) => {
    const product = products.find((item) => item.id === line.productId);
    return product ? [{ product, quantity: line.quantity }] : [];
  });

  const itemLabel = cartSummary.itemCount === 1 ? "item" : "items";

  const updateField = (field: keyof CheckoutFormValues, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) =>
      previous[field] ? { ...previous, [field]: undefined } : previous,
    );
  };

  const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) {
      return;
    }
    setSubmitError(null);
    const nextErrors = validateCheckoutForm(form);
    setErrors(nextErrors);

    const firstInvalid = firstInvalidFormField(nextErrors);
    if (firstInvalid) {
      document.getElementById(`checkout-${firstInvalid}`)?.focus();
      return;
    }

    if (!user) {
      setSubmitError("Please log in to place your order.");
      return;
    }

    setSubmitting(true);
    try {
      // Make sure the server has the latest bag before the order is priced.
      await flushCart();
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode: form.pincode.trim(),
          paymentMethod: form.paymentMethod,
        }),
      });
      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 401) {
          setSubmitError("Your session has ended. Please log in again to place your order.");
        } else {
          setSubmitError(data?.error ?? "Could not place your order. Please try again.");
        }
        return;
      }

      setOrder(data.order as OrderSnapshot);
      clearAll();
      void refreshStock();
    } catch {
      setSubmitError("Could not reach the server. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (order) {
    const payment =
      PAYMENT_METHODS.find((option) => option.id === order.paymentMethod)?.label ??
      "Payment on delivery";

    return (
      <main id="main-content" className="bg-paper py-14 md:py-20">
        <div className="wrap">
          <div className="mx-auto max-w-2xl">
            <div className="flex flex-col items-center text-center">
              <div className="success-burst">
                <Check size={46} strokeWidth={3} aria-hidden="true" />
              </div>
              <p className="eyebrow mt-7 text-ink/50">Order confirmed</p>
              <h1 className="mt-2 font-display text-[clamp(2.2rem,5vw,3.2rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
                Your toys are booked!
              </h1>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/65">
                Thanks, {order.name.split(" ")[0]}. We have your order details.
                Pay cash when your order arrives.
              </p>
            </div>

            <div className="mt-8 rounded-[26px] border-2 border-ink bg-sun/35 p-5 text-center shadow-[4px_4px_0_var(--ink)] sm:p-6">
              <p className="eyebrow text-ink/55">Order reference</p>
              <p className="mt-1 font-mono text-2xl font-bold tracking-[-0.02em] sm:text-3xl">
                {order.id}
              </p>
              <p className="mt-2 text-xs text-ink/60">
                Keep this reference for your records.
              </p>
            </div>

            <div className="mt-6 rounded-[26px] border-2 border-ink bg-cream p-5 sm:p-6">
              <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Order summary
              </h2>
              <ul className="mt-4 divide-y-2 divide-dashed divide-ink/15">
                {order.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-start justify-between gap-3 py-2.5 text-sm"
                  >
                    <span className="font-medium">
                      <span className="font-mono text-xs font-bold text-ink/50">
                        {item.quantity}×
                      </span>{" "}
                      {item.name}
                    </span>
                    <span className="font-mono font-bold">
                      {formatINR(item.lineTotal)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 space-y-1.5 border-t-2 border-ink pt-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-ink/60">Subtotal</span>
                  <span className="font-mono font-bold">
                    {formatINR(order.summary.subtotal)}
                  </span>
                </div>
                {order.summary.discount > 0 && (
                  <div className="flex justify-between text-cobalt">
                    <span className="font-semibold">Bundle saving (10%)</span>
                    <span className="font-mono font-bold">
                      −{formatINR(order.summary.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-ink/60">Delivery</span>
                  <span className="font-mono font-bold">
                    {order.summary.shipping === 0
                      ? "Free"
                      : formatINR(order.summary.shipping)}
                  </span>
                </div>
                <div className="flex items-end justify-between border-t-2 border-dashed border-ink/25 pt-3">
                  <span className="font-display text-lg font-extrabold">
                    Total ({order.summary.itemCount} {order.summary.itemCount === 1 ? "item" : "items"})
                  </span>
                  <span className="font-mono text-xl font-bold">
                    {formatINR(order.summary.total)}
                  </span>
                </div>
              </div>

              <div className="mt-5 grid gap-4 border-t-2 border-dashed border-ink/20 pt-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="eyebrow text-ink/50">Deliver to</p>
                  <p className="mt-1.5 font-bold">{order.name}</p>
                  <p className="text-ink/70">
                    {order.address}, {order.city}, {order.state} {order.pincode}
                  </p>
                  <p className="text-ink/70">{order.phone}</p>
                </div>
                <div>
                  <p className="eyebrow text-ink/50">Payment method</p>
                  <p className="mt-1.5 font-bold">{payment}</p>
                  <p className="text-ink/70">Pay when your order arrives.</p>
                </div>
              </div>
            </div>

            <Link href="/#shop" className="btn btn-primary mt-6 w-full">
              Keep browsing
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!authReady) {
    return (
      <main id="main-content" className="bg-paper py-16 md:py-24">
        <div className="wrap">
          <p className="mx-auto max-w-md text-center text-sm text-ink/65">
            Checking your account…
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main id="main-content" className="bg-paper py-16 md:py-20">
        <div className="wrap">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] border-2 border-ink bg-sun/35 px-6 py-14 text-center shadow-[4px_4px_0_var(--ink)]">
            <div className="grid h-24 w-24 place-items-center rounded-[30px] border-2 border-ink bg-cream">
              <ShieldCheck size={44} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-6 text-ink/55">One quick step</p>
            <h1 className="mt-2 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
              Log in to place your order.
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/70">
              Your bag is saved to your account, so you can find it on any
              visit. Log in or create an account to continue.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href="/login?next=/checkout" className="btn btn-primary">
                Log in
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link href="/signup?next=/checkout" className="btn btn-outline">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (user.role === "owner") {
    return (
      <main id="main-content" className="bg-paper py-16 md:py-24">
        <div className="wrap">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] border-2 border-ink bg-sun/35 px-6 py-14 text-center shadow-[4px_4px_0_var(--ink)]">
            <div className="grid h-24 w-24 place-items-center rounded-[30px] border-2 border-ink bg-cream">
              <ShieldCheck size={44} aria-hidden="true" />
            </div>
            <p className="eyebrow mt-6 text-ink/55">Not available for this account</p>
            <h1 className="mt-2 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
              Owner accounts cannot place orders.
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/70">
              Only customer accounts can buy toys on ToyBox.
            </p>
            <Link href="/#shop" className="btn btn-primary mt-7">
              Browse toys
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (lines.length === 0) {
    return (
      <main id="main-content" className="bg-paper py-16 md:py-24">
        <div className="wrap">
          <div className="mx-auto flex max-w-xl flex-col items-center rounded-[28px] border-2 border-dashed border-ink/30 bg-cream px-6 py-14 text-center">
            <div className="grid h-28 w-28 place-items-center rounded-[36px] border-2 border-ink bg-sun shadow-[5px_5px_0_var(--ink)]">
              <ShoppingBag size={48} aria-hidden="true" />
            </div>
            <h1 className="mt-7 font-display text-[2rem] font-extrabold leading-none tracking-[-0.04em]">
              Your bag is empty.
            </h1>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/65">
              Add a toy or two before checking out. Your bag is waiting for
              something fun.
            </p>
            <Link href="/#shop" className="btn btn-primary mt-7">
              Browse toys
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const inputClass = (field: keyof CheckoutFormValues) =>
    `field-input ${errors[field] ? "has-error" : ""}`;

  return (
    <main id="main-content" className="bg-paper pb-16">
      <section className="subpage-header border-b-2 border-ink py-10 md:py-14">
        <div className="wrap relative z-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-coral">Almost playtime</p>
              <h1 className="section-title mt-3">Checkout</h1>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ink/70 sm:text-right">
              Enter your delivery details and check how you want to pay.
            </p>
          </div>
        </div>
      </section>

      <div className="wrap pt-10 md:pt-12">

        <form
          className="mt-10 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start"
          onSubmit={handlePlaceOrder}
          noValidate
        >
          <div className="space-y-8 rounded-[26px] border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)] sm:p-7">
            <fieldset>
              <legend className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Contact details
              </legend>

              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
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

                <div className="sm:col-span-2">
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
                    placeholder="+91 98765 43210"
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
              </div>
            </fieldset>

            <fieldset>
              <legend className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Delivery address
              </legend>

              <div className="mt-4 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-address" className="field-label">
                    House / street
                  </label>
                  <textarea
                    id="checkout-address"
                    name="address"
                    rows={3}
                    autoComplete="street-address"
                    className={inputClass("address")}
                    placeholder="Flat 4B, 12 MG Road, near the park"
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

                <div>
                  <label htmlFor="checkout-city" className="field-label">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    name="city"
                    type="text"
                    autoComplete="address-level2"
                    className={inputClass("city")}
                    placeholder="Bengaluru"
                    value={form.city}
                    onChange={(event) => updateField("city", event.target.value)}
                    aria-invalid={errors.city ? true : undefined}
                    aria-describedby={errors.city ? "checkout-city-error" : undefined}
                  />
                  {errors.city && (
                    <p id="checkout-city-error" className="field-error">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-state" className="field-label">
                    State
                  </label>
                  <input
                    id="checkout-state"
                    name="state"
                    type="text"
                    autoComplete="address-level1"
                    className={inputClass("state")}
                    placeholder="Karnataka"
                    value={form.state}
                    onChange={(event) => updateField("state", event.target.value)}
                    aria-invalid={errors.state ? true : undefined}
                    aria-describedby={errors.state ? "checkout-state-error" : undefined}
                  />
                  {errors.state && (
                    <p id="checkout-state-error" className="field-error">
                      {errors.state}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-pincode" className="field-label">
                    PIN code
                  </label>
                  <input
                    id="checkout-pincode"
                    name="pincode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    maxLength={6}
                    className={inputClass("pincode")}
                    placeholder="560001"
                    value={form.pincode}
                    onChange={(event) => updateField("pincode", event.target.value)}
                    aria-invalid={errors.pincode ? true : undefined}
                    aria-describedby={errors.pincode ? "checkout-pincode-error" : undefined}
                  />
                  {errors.pincode && (
                    <p id="checkout-pincode-error" className="field-error">
                      {errors.pincode}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            <fieldset aria-describedby={errors.paymentMethod ? "checkout-paymentMethod-error" : undefined}>
              <legend className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Payment method
              </legend>

              <div className="mt-4 grid gap-3">
                {PAYMENT_METHODS.map((option, index) => {
                  const active = form.paymentMethod === option.id;
                  const disabled = !option.available;
                  return (
                    <label
                      key={option.id}
                      aria-disabled={disabled ? true : undefined}
                      className={`flex items-start gap-3 rounded-2xl border-2 px-4 py-3.5 transition-colors ${
                        disabled
                          ? "cursor-not-allowed border-ink/25 bg-ink/5 text-ink/45"
                          : active
                            ? "cursor-pointer border-ink bg-sun/60"
                            : "cursor-pointer border-ink bg-paper hover:bg-sun/25"
                      }`}
                    >
                      <input
                        id={index === 0 ? "checkout-paymentMethod" : `checkout-payment-${option.id}`}
                        type="radio"
                        name="paymentMethod"
                        value={option.id}
                        checked={active}
                        disabled={disabled}
                        onChange={() => updateField("paymentMethod", option.id)}
                        className="mt-1 h-4 w-4 accent-[var(--ink)]"
                      />
                      <span className="flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-base font-bold tracking-[-0.02em]">
                            {option.label}
                          </span>
                          {disabled && (
                            <span className="rounded-full border border-ink/25 px-2 py-0.5 font-mono text-[0.6rem] font-bold uppercase tracking-[0.1em]">
                              Coming soon
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block text-sm">
                          {option.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {errors.paymentMethod && (
                <p id="checkout-paymentMethod-error" className="field-error">
                  {errors.paymentMethod}
                </p>
              )}
            </fieldset>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/55">
              <ShieldCheck size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
              Only Cash on Delivery is available now. UPI and Card payments are
              coming soon. No card details are needed.
            </p>
          </div>

          <aside className="rounded-[26px] border-2 border-ink bg-cream p-5 shadow-[4px_4px_0_var(--ink)] lg:sticky lg:top-28 sm:p-6">
            <h2 className="font-display text-xl font-extrabold tracking-[-0.03em]">
              Order summary
            </h2>
            <p className="mt-1 text-xs text-ink/55">
              {cartSummary.itemCount} {itemLabel} in your bag
            </p>

            <ul className="mt-4 divide-y-2 divide-dashed divide-ink/15">
              {lines.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3 py-3">
                  <div
                    className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 border-ink"
                    style={{ backgroundColor: product.tint }}
                    aria-hidden="true"
                  >
                    <ProductImage
                      product={product}
                      alt=""
                      sizes="56px"
                      className="h-full w-full object-cover"
                      fallbackClassName="h-auto w-[84%]"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-[1.02rem] font-bold leading-tight tracking-[-0.02em]">
                      {product.name}
                    </p>
                    <p className="mt-1 text-xs text-ink/55">
                      {getCategory(product.category).name} · {quantity} ×{" "}
                      {formatINR(product.price)}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-sm font-bold">
                    {formatINR(product.price * quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t-2 border-ink pt-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-ink/65">Subtotal</span>
                <span className="font-mono font-bold">
                  {formatINR(cartSummary.subtotal)}
                </span>
              </div>

              {cartSummary.discount > 0 && (
                <div className="flex items-center justify-between text-cobalt">
                  <span className="font-semibold">Bundle saving (10%)</span>
                  <span className="font-mono font-bold">
                    −{formatINR(cartSummary.discount)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-ink/65">Delivery</span>
                <span className="font-mono font-bold">
                  {cartSummary.shipping === 0
                    ? "Free"
                    : formatINR(cartSummary.shipping)}
                </span>
              </div>
            </div>

            {cartSummary.amountToFreeShipping > 0 && (
              <p className="mt-4 flex items-start gap-2 rounded-2xl border-2 border-ink bg-sun/35 px-3.5 py-3 text-xs font-semibold leading-snug">
                <Truck size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                Add {formatINR(cartSummary.amountToFreeShipping)} more for free
                shipping.
              </p>
            )}

            <div className="mt-4 flex items-end justify-between border-t-2 border-dashed border-ink/25 pt-4">
              <span className="font-display text-xl font-extrabold tracking-[-0.03em]">
                Total
              </span>
              <span className="font-mono text-2xl font-bold tracking-[-0.05em]">
                {formatINR(cartSummary.total)}
              </span>
            </div>

            {submitError && (
              <p role="alert" className="mt-4 rounded-2xl border-2 border-ink bg-coral/15 px-3.5 py-3 text-sm font-semibold leading-snug text-[#9E3315]">
                {submitError}
              </p>
            )}

            <button
              type="submit"
              className="btn btn-primary mt-5 w-full"
              disabled={submitting}
            >
              {submitting
                ? "Placing order…"
                : `Place order · ${formatINR(cartSummary.total)}`}
              <ArrowRight size={18} aria-hidden="true" />
            </button>

            <Link
              href="/#shop"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full px-2 py-2 text-sm font-bold underline decoration-2 underline-offset-4 transition-colors hover:text-cobalt"
            >
              Keep shopping
            </Link>
          </aside>
        </form>
      </div>
    </main>
  );
}
