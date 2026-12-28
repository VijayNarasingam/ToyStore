"use client";

import Link from "next/link";
import { Eye, Heart, Plus, Star } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatINR, getCategory } from "@/lib/products";
import ProductImage from "./ProductImage";

interface ProductCardProps {
  product: Product;
  isSaved: boolean;
  onToggleSaved: (productId: string) => void;
  onOpen: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  rank?: number;
}

export default function ProductCard({
  product,
  isSaved,
  onToggleSaved,
  onOpen,
  onQuickAdd,
  rank,
}: ProductCardProps) {
  const category = getCategory(product.category);
  const soldOut = product.stock <= 0;

  return (
    <article className="product-card flex h-full flex-col text-ink">
      <div className="relative">
        <button
          type="button"
          className="product-art group/art"
          style={{ backgroundColor: product.tint }}
          onClick={() => onOpen(product)}
          aria-label={`View details for ${product.name}`}
        >
          <span className="pointer-events-none absolute left-3 top-3 z-10 flex flex-col items-start gap-2">
            {rank !== undefined && (
              <span className="rank-badge">#{rank}</span>
            )}
            {product.badge && rank === undefined && (
              <span className="toy-badge">{product.badge}</span>
            )}
          </span>

          <ProductImage
            product={product}
            sizes="(min-width: 1280px) 380px, (min-width: 640px) 45vw, 92vw"
            className="product-art-img"
          />

          <span className="view-chip" aria-hidden="true">
            <Eye size={14} />
            Quick view
          </span>
        </button>

        <button
          type="button"
          className="wish-btn"
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          onClick={() => onToggleSaved(product.id)}
        >
          <Heart
            size={18}
            aria-hidden="true"
            fill={isSaved ? "var(--coral)" : "none"}
            stroke={isSaved ? "var(--coral)" : "currentColor"}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 font-mono text-[0.64rem] font-bold uppercase tracking-[0.12em] text-ink/55">
          <Link
            href={`/categories/${category.id}`}
            className="rounded-md transition-colors hover:text-cobalt"
            aria-label={`View all ${category.name} toys`}
          >
            {category.name}
          </Link>
          <span className="flex items-center gap-1">
            <span className="h-1 w-1 rounded-full bg-coral" aria-hidden="true" />
            {product.ageRange}
          </span>
        </div>

        <h3 className="mt-2 font-display text-[1.42rem] font-bold leading-[1.02] tracking-[-0.035em]">
          <button
            type="button"
            className="rounded-md text-left transition-colors hover:text-cobalt"
            onClick={() => onOpen(product)}
          >
            {product.name}
          </button>
        </h3>

        <p className="mt-2 line-clamp-2 text-[0.92rem] leading-relaxed text-ink/65">
          {product.description}
        </p>

        <div className="mt-auto flex items-end justify-between gap-3 pt-5">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-bold">
              <Star
                size={14}
                aria-hidden="true"
                fill="var(--sun)"
                stroke="var(--ink)"
                strokeWidth={1.6}
              />
              <span>{product.rating.toFixed(1)}</span>
              <span className="font-medium text-ink/45">
                ({product.reviewCount})
              </span>
              <span className="sr-only">out of 5 stars</span>
            </p>
            <p className="mt-1 font-mono text-[1.2rem] font-bold tracking-[-0.04em]">
              {formatINR(product.price)}
            </p>
          </div>

          <button
            type="button"
            className="quick-add"
            onClick={() => onQuickAdd(product)}
            disabled={soldOut}
            aria-label={
              soldOut
                ? `${product.name} is out of stock`
                : `Add ${product.name} to bag`
            }
          >
            <Plus size={17} aria-hidden="true" strokeWidth={2.6} />
            {soldOut ? "Sold out" : "Add"}
          </button>
        </div>
      </div>
    </article>
  );
}
