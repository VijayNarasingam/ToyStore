"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Heart, Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryId, Product } from "@/lib/products";
import { CATEGORIES, getCategory, getCategoryCount } from "@/lib/products";
import ProductCard from "./ProductCard";

type SortOption = "featured" | "price-asc" | "price-desc" | "rating-desc";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "rating-desc", label: "Top rated" },
];

interface ShopProps {
  products: readonly Product[];
  wishlist: string[];
  category: CategoryId | "all";
  savedOnly: boolean;
  onCategoryChange: (category: CategoryId | "all") => void;
  onSavedOnlyChange: (savedOnly: boolean) => void;
  onToggleSaved: (productId: string) => void;
  onOpen: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export default function Shop({
  products,
  wishlist,
  category,
  savedOnly,
  onCategoryChange,
  onSavedOnlyChange,
  onToggleSaved,
  onOpen,
  onQuickAdd,
}: ShopProps) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("featured");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    let list = products.filter((product) => {
      if (category !== "all" && product.category !== category) {
        return false;
      }

      if (savedOnly && !wishlist.includes(product.id)) {
        return false;
      }

      if (normalizedQuery) {
        const haystack = [
          product.name,
          product.description,
          getCategory(product.category).name,
          product.ageRange,
          product.badge ?? "",
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }

      return true;
    });

    if (sort === "price-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sort === "price-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (sort === "rating-desc") {
      list = [...list].sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
      );
    }

    return list;
  }, [products, category, savedOnly, wishlist, normalizedQuery, sort]);

  const hasActiveFilters =
    normalizedQuery.length > 0 || category !== "all" || savedOnly;

  const selectAll = () => {
    onCategoryChange("all");
    onSavedOnlyChange(false);
  };

  const selectCategory = (nextCategory: CategoryId) => {
    onCategoryChange(nextCategory);
    onSavedOnlyChange(false);
  };

  const selectSaved = () => {
    onCategoryChange("all");
    onSavedOnlyChange(true);
  };

  const clearFilters = () => {
    setQuery("");
    onCategoryChange("all");
    onSavedOnlyChange(false);
  };

  const emptyWishlist = savedOnly && wishlist.length === 0;

  return (
    <section id="shop" className="bg-paper py-20 md:py-28">
      <div className="wrap">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-coral">The whole toy box</p>
            <h2 className="section-title mt-3">Find their next favourite.</h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-ink/65 md:pb-1 md:text-right">
            Every toy is original, age-tagged and ready to ship. Search it, sort
            it, or browse by mood.
          </p>
        </div>

        <div className="mt-9 space-y-4">
          <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <button
              type="button"
              className={`chip ${!savedOnly && category === "all" ? "chip-active" : ""}`}
              aria-pressed={!savedOnly && category === "all"}
              onClick={selectAll}
            >
              All toys
              <span className="chip-count">{products.length}</span>
            </button>

            {CATEGORIES.map((item) => {
              const active = !savedOnly && category === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${active ? "chip-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => selectCategory(item.id)}
                >
                  <span
                    className="h-2 w-2 rounded-full border border-ink/40"
                    style={{ backgroundColor: item.accent }}
                    aria-hidden="true"
                  />
                  {item.name}
                  <span className="chip-count">{getCategoryCount(item.id)}</span>
                </button>
              );
            })}

            <button
              type="button"
              className={`chip ${savedOnly ? "chip-active" : ""}`}
              aria-pressed={savedOnly}
              onClick={selectSaved}
            >
              <Heart
                size={15}
                aria-hidden="true"
                fill={savedOnly ? "var(--coral)" : "none"}
              />
              Saved
              <span className="chip-count">{wishlist.length}</span>
            </button>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <label htmlFor="catalog-search" className="sr-only">
                Search toys
              </label>
              <Search
                size={19}
                aria-hidden="true"
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/50"
              />
              <input
                id="catalog-search"
                type="search"
                name="catalog-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search toys, like “bunny” or “puzzle”"
                className="search-input"
                autoComplete="off"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    document.getElementById("catalog-search")?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-ink/55 transition-colors hover:bg-sun hover:text-ink"
                >
                  <X size={17} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="relative md:w-60 md:shrink-0">
              <label htmlFor="sort-toys" className="sr-only">
                Sort toys
              </label>
              <select
                id="sort-toys"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortOption)}
                className="sort-select"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    Sort: {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p
              className="font-mono text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink/55"
              aria-live="polite"
            >
              Showing {filteredProducts.length} of {products.length} toys
              {normalizedQuery ? ` for “${query.trim()}”` : ""}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-bold underline decoration-2 underline-offset-4 transition-colors hover:text-cobalt"
              >
                <X size={15} aria-hidden="true" />
                Clear filters
              </button>
            )}
          </div>
        </div>

        {filteredProducts.length > 0 ? (
          <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isSaved={wishlist.includes(product.id)}
                onToggleSaved={onToggleSaved}
                onOpen={onOpen}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center rounded-[28px] border-2 border-dashed border-ink/30 bg-cream px-6 py-14 text-center">
            <span
              className="grid h-20 w-20 place-items-center rounded-[26px] border-2 border-ink bg-sun shadow-[4px_4px_0_var(--ink)]"
              aria-hidden="true"
            >
              {emptyWishlist ? <Heart size={32} /> : <SlidersHorizontal size={30} />}
            </span>
            <h3 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.04em]">
              {emptyWishlist ? "No favourites yet." : "No toys match that search."}
            </h3>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
              {emptyWishlist
                ? "Tap the heart on any toy and it will wait for you here."
                : "Try a different word or clear the filters to see the whole toy box again."}
            </p>
            <button type="button" className="btn btn-primary mt-6" onClick={clearFilters}>
              {emptyWishlist ? "Browse all toys" : "Clear filters"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
