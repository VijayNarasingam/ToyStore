"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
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
import ProductImage from "./ProductImage";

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
  onShopAll,
}: CartDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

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
  }, []);

  const requestClose = () => {
    dialogRef.current?.close();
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
          <p className="eyebrow text-ink/50">
            {summary.itemCount} {itemLabel} inside
          </p>
          <h2
            id="cart-drawer-title"
            ref={titleRef}
            tabIndex={-1}
            className="mt-1 font-display text-[2rem] font-extrabold leading-none tracking-[-0.045em] focus:outline-none"
          >
            Your bag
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

      {lines.length === 0 && (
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

      {lines.length > 0 && (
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
                      className="flex h-[86px] w-[86px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-ink"
                      style={{ backgroundColor: product.tint }}
                      aria-hidden="true"
                    >
                      <ProductImage
                        product={product}
                        alt=""
                        sizes="86px"
                        className="h-full w-full object-cover"
                        fallbackClassName="h-auto w-[84%]"
                      />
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

            <Link
              href="/checkout"
              className="btn btn-primary mt-4 w-full"
              onClick={requestClose}
            >
              Go to checkout
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <p className="mt-2.5 text-center text-xs text-ink/50">
              Demo checkout. No payment is taken.
            </p>
          </div>
        </div>
      )}
    </dialog>
  );
}
