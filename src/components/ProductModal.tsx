"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import type { Product } from "@/lib/products";
import { formatINR, getCategory } from "@/lib/products";
import { getMaxQuantity } from "@/lib/cart";
import ProductImage from "./ProductImage";

interface ProductModalProps {
  product: Product;
  isSaved: boolean;
  inBag: number;
  onClose: () => void;
  onAdd: (product: Product, quantity: number) => void;
  onToggleSaved: (productId: string) => void;
}

export default function ProductModal({
  product,
  isSaved,
  inBag,
  onClose,
  onAdd,
  onToggleSaved,
}: ProductModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const category = getCategory(product.category);
  const limit = getMaxQuantity(product.stock);
  const remaining = Math.max(0, limit - inBag);
  const [quantity, setQuantity] = useState(1);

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

  const requestClose = () => {
    dialogRef.current?.close();
  };

  const addDisabled = remaining <= 0;
  const safeQuantity = Math.min(quantity, Math.max(1, remaining));
  const titleId = `product-title-${product.id}`;

  return (
    <dialog
      ref={dialogRef}
      className="product-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          requestClose();
        }
      }}
    >
      <div className="product-modal-shell">
        <button
          type="button"
          className="icon-btn absolute right-4 top-4 z-30 bg-cream"
          aria-label="Close product details"
          onClick={requestClose}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="product-modal-panel">
        <div className="product-modal-art" style={{ backgroundColor: product.tint }}>
          <Link
            href={`/categories/${category.id}`}
            className="toy-badge absolute left-5 top-5 z-10"
            onClick={onClose}
          >
            {category.name}
          </Link>
          <ProductImage
            product={product}
            priority
            sizes="(min-width: 768px) 460px, 92vw"
            className="product-modal-img"
            fallbackClassName="product-modal-svg"
          />
          <span className="absolute bottom-5 left-5 z-10 rounded-full border-2 border-ink bg-cream px-3.5 py-1.5 font-mono text-[0.66rem] font-bold uppercase tracking-[0.1em]">
            Ages {product.ageRange}
          </span>
        </div>

        <div className="product-modal-content">
          <p className="eyebrow pr-12 text-ink/50">
            ToyBox pick · {product.id.replaceAll("-", " ")}
          </p>
          <h2
            id={titleId}
            className="mt-3 pr-6 font-display text-[clamp(2rem,4vw,3rem)] font-extrabold leading-[0.95] tracking-[-0.045em]"
          >
            {product.name}
          </h2>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Star
                size={16}
                aria-hidden="true"
                fill="var(--sun)"
                stroke="var(--ink)"
                strokeWidth={1.8}
              />
              {product.rating.toFixed(1)}
              <span className="font-medium text-ink/50">
                ({product.reviewCount} reviews)
              </span>
              <span className="sr-only">out of 5 stars</span>
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                product.stock <= 10 ? "bg-coral/15 text-[#9E3315]" : "bg-mint/50 text-ink"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  product.stock <= 10 ? "bg-coral" : "bg-[#18B58A]"
                }`}
                aria-hidden="true"
              />
              {product.stock <= 0
                ? "Out of stock"
                : product.stock <= 10
                  ? `Only ${product.stock} left in stock`
                  : `In stock (${product.stock} ready to ship)`}
            </span>
          </div>

          <p className="mt-5 text-base leading-relaxed text-ink/70">
            {product.description}
          </p>

          <div className="mt-6 flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-ink/50">Price</p>
              <p className="mt-1 font-mono text-[2.1rem] font-bold leading-none tracking-[-0.06em]">
                {formatINR(product.price)}
              </p>
            </div>

            <div>
              <p id="product-qty-label" className="eyebrow text-right text-ink/50">
                Quantity
              </p>
              <div
                className="mt-2 inline-flex items-center rounded-full border-2 border-ink bg-cream"
                role="group"
                aria-labelledby="product-qty-label"
              >
                <button
                  type="button"
                  className="qty-btn"
                  aria-label={`Decrease quantity of ${product.name}`}
                  disabled={safeQuantity <= 1 || addDisabled}
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                >
                  <Minus size={16} aria-hidden="true" />
                </button>
                <span
                  className="w-9 text-center font-mono text-base font-bold"
                  aria-live="polite"
                >
                  {safeQuantity}
                </span>
                <button
                  type="button"
                  className="qty-btn"
                  aria-label={`Increase quantity of ${product.name}`}
                  disabled={addDisabled || safeQuantity >= remaining}
                  onClick={() =>
                    setQuantity((current) => Math.min(Math.max(1, remaining), current + 1))
                  }
                >
                  <Plus size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {inBag > 0 && (
            <p className="mt-3 text-right text-xs text-ink/55">
              {inBag} already in your bag · limit {limit} per order
            </p>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              className="btn btn-primary flex-1 px-5"
              disabled={addDisabled}
              onClick={() => {
                if (addDisabled) {
                  return;
                }
                onAdd(product, safeQuantity);
                requestClose();
              }}
            >
              {product.stock <= 0 ? (
                "Out of stock"
              ) : addDisabled ? (
                "Bag limit reached"
              ) : (
                <>
                  <ShoppingBag size={18} aria-hidden="true" />
                  Add {safeQuantity} to bag · {formatINR(product.price * safeQuantity)}
                </>
              )}
            </button>
            <button
              type="button"
              className="btn btn-outline px-5"
              aria-pressed={isSaved}
              onClick={() => onToggleSaved(product.id)}
            >
              <Heart
                size={18}
                aria-hidden="true"
                fill={isSaved ? "var(--coral)" : "none"}
                stroke={isSaved ? "var(--coral)" : "currentColor"}
              />
              {isSaved ? "Saved" : "Save"}
            </button>
          </div>

          <div className="mt-6 grid gap-3 border-t-2 border-dashed border-ink/20 pt-5 text-xs font-semibold text-ink/70 sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <Truck size={17} aria-hidden="true" className="shrink-0 text-cobalt" />
              Free shipping over ₹999
            </p>
            <p className="flex items-center gap-2">
              <RotateCcw size={16} aria-hidden="true" className="shrink-0 text-cobalt" />
              Easy 7-day returns
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck size={17} aria-hidden="true" className="shrink-0 text-cobalt" />
              Kid-safe materials
            </p>
          </div>
        </div>
        </div>
      </div>
    </dialog>
  );
}
