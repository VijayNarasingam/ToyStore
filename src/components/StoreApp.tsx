"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { CategoryId, Product } from "@/lib/products";
import {
  BESTSELLER_IDS,
  FEATURED_IDS,
  PRODUCTS,
} from "@/lib/products";
import {
  addToCart,
  clearCart,
  countItems,
  getCartSummary,
  getMaxQuantity,
  MAX_ITEM_QUANTITY,
  removeFromCart,
  setQuantity,
  type CartLine,
} from "@/lib/cart";
import Header from "./Header";
import Hero from "./Hero";
import {
  BestsellersSection,
  CategoryGrid,
  FeaturedSection,
  OffersSection,
  SiteFooter,
  TestimonialsSection,
  TrustBar,
} from "./Sections";
import Shop from "./Shop";
import ProductModal from "./ProductModal";
import CartDrawer from "./CartDrawer";

const FEATURED_PRODUCTS = FEATURED_IDS.map((id) =>
  PRODUCTS.find((product) => product.id === id),
).filter((product): product is Product => product !== undefined);

const BESTSELLER_PRODUCTS = BESTSELLER_IDS.map((id) =>
  PRODUCTS.find((product) => product.id === id),
).filter((product): product is Product => product !== undefined);

interface ToastState {
  id: number;
  message: string;
}

export default function StoreApp() {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [category, setCategory] = useState<CategoryId | "all">("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const cartCount = countItems(cart);
  const cartSummary = getCartSummary(cart, PRODUCTS);

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now() + Math.random(), message });
  }, []);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current));
    }, 3200);

    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToShop = useCallback((focusSearch = false) => {
    window.setTimeout(() => {
      document.getElementById("shop")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      if (focusSearch) {
        document.getElementById("catalog-search")?.focus({ preventScroll: true });
      }
    }, 40);
  }, []);

  const handleShopAll = useCallback(() => {
    setCategory("all");
    setSavedOnly(false);
    setCartOpen(false);
    scrollToShop(false);
  }, [scrollToShop]);

  const handleSearchOpen = useCallback(() => {
    setCategory("all");
    setSavedOnly(false);
    scrollToShop(true);
  }, [scrollToShop]);

  const handleWishlistOpen = useCallback(() => {
    setCategory("all");
    setSavedOnly(true);
    scrollToShop(false);
  }, [scrollToShop]);

  const handleSelectCategory = useCallback(
    (nextCategory: CategoryId) => {
      setCategory(nextCategory);
      setSavedOnly(false);
      scrollToShop(false);
    },
    [scrollToShop],
  );

  const handleToggleSaved = useCallback(
    (productId: string) => {
      const product = PRODUCTS.find((item) => item.id === productId);
      const wasSaved = wishlist.includes(productId);

      setWishlist((current) =>
        current.includes(productId)
          ? current.filter((id) => id !== productId)
          : [...current, productId],
      );

      notify(
        wasSaved
          ? `${product?.name ?? "Toy"} removed from your wishlist.`
          : `${product?.name ?? "Toy"} saved to your wishlist.`,
      );
    },
    [notify, wishlist],
  );

  const handleAdd = useCallback(
    (product: Product, quantity = 1) => {
      const inBag = cart.find((line) => line.productId === product.id)?.quantity ?? 0;
      const limit = getMaxQuantity(product.stock);

      if (inBag >= limit) {
        notify(
          `Bag limit reached: you can order up to ${Math.min(limit, MAX_ITEM_QUANTITY)} of this toy.`,
        );
        return;
      }

      const amountToAdd = Math.min(quantity, limit - inBag);
      setCart((current) => addToCart(current, product.id, amountToAdd, product.stock));
      notify(
        amountToAdd === 1
          ? `${product.name} added to your bag.`
          : `${amountToAdd} × ${product.name} added to your bag.`,
      );
    },
    [cart, notify],
  );

  const handleChangeQuantity = useCallback((productId: string, quantity: number) => {
    const product = PRODUCTS.find((item) => item.id === productId);
    if (!product) {
      return;
    }
    setCart((current) => setQuantity(current, productId, quantity, product.stock));
  }, []);

  const handleRemove = useCallback((productId: string) => {
    setCart((current) => removeFromCart(current, productId));
  }, []);

  const handleClearCart = useCallback(() => {
    setCart(clearCart());
  }, []);

  const openCart = useCallback(() => {
    setToast(null);
    setCartOpen(true);
  }, []);

  const openProduct = useCallback((product: Product) => {
    setSelectedProduct(product);
  }, []);

  const selectedProductInBag = selectedProduct
    ? (cart.find((line) => line.productId === selectedProduct.id)?.quantity ?? 0)
    : 0;

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onOpenCart={openCart}
        onOpenWishlist={handleWishlistOpen}
        onSearch={handleSearchOpen}
      />

      <main id="main-content">
        <Hero onShopAll={handleShopAll} />
        <TrustBar />
        <CategoryGrid onSelectCategory={handleSelectCategory} />
        <FeaturedSection
          products={FEATURED_PRODUCTS}
          wishlist={wishlist}
          onToggleSaved={handleToggleSaved}
          onOpen={openProduct}
          onQuickAdd={(product) => handleAdd(product, 1)}
          onShopAll={handleShopAll}
        />
        <OffersSection onShopAll={handleShopAll} />
        <BestsellersSection
          products={BESTSELLER_PRODUCTS}
          wishlist={wishlist}
          onToggleSaved={handleToggleSaved}
          onOpen={openProduct}
          onQuickAdd={(product) => handleAdd(product, 1)}
          onShopAll={handleShopAll}
        />
        <Shop
          products={PRODUCTS}
          wishlist={wishlist}
          category={category}
          savedOnly={savedOnly}
          onCategoryChange={setCategory}
          onSavedOnlyChange={setSavedOnly}
          onToggleSaved={handleToggleSaved}
          onOpen={openProduct}
          onQuickAdd={(product) => handleAdd(product, 1)}
        />
        <TestimonialsSection />
      </main>

      <SiteFooter onShopAll={handleShopAll} />

      {selectedProduct && (
        <ProductModal
          key={selectedProduct.id}
          product={selectedProduct}
          isSaved={wishlist.includes(selectedProduct.id)}
          inBag={selectedProductInBag}
          onClose={() => setSelectedProduct(null)}
          onAdd={handleAdd}
          onToggleSaved={handleToggleSaved}
        />
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          products={PRODUCTS}
          summary={cartSummary}
          onClose={() => setCartOpen(false)}
          onChangeQuantity={handleChangeQuantity}
          onRemove={handleRemove}
          onClearCart={handleClearCart}
          onShopAll={handleShopAll}
        />
      )}

      <div
        className="toast-wrap"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {toast && (
          <div key={toast.id} className="toast">
            <span
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sun text-ink"
              aria-hidden="true"
            >
              <Check size={17} strokeWidth={3} />
            </span>
            <span className="min-w-0 flex-1 text-sm font-semibold leading-snug">
              {toast.message}
            </span>
            <button
              type="button"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sun px-3 py-2 text-xs font-bold text-ink transition-transform hover:-translate-y-0.5"
              onClick={openCart}
            >
              <ShoppingBag size={14} aria-hidden="true" />
              View bag
            </button>
          </div>
        )}
      </div>
    </>
  );
}
