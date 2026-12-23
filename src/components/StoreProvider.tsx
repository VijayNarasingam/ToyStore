"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { Check, ShoppingBag } from "lucide-react";
import type { Product } from "@/lib/products";
import { PRODUCTS } from "@/lib/products";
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
  type CartSummary,
} from "@/lib/cart";
import ProductModal from "./ProductModal";
import CartDrawer from "./CartDrawer";

interface ToastState {
  id: number;
  message: string;
}

interface StoreContextValue {
  cart: CartLine[];
  wishlist: string[];
  cartCount: number;
  cartSummary: CartSummary;
  savedOnly: boolean;
  setSavedOnly: (savedOnly: boolean) => void;
  addProduct: (product: Product, quantity?: number) => void;
  changeQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearAll: () => void;
  toggleSaved: (productId: string) => void;
  openProduct: (product: Product) => void;
  openCart: () => void;
  shopAll: () => void;
  searchOpen: () => void;
  wishlistOpen: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function useStore(): StoreContextValue {
  const value = useContext(StoreContext);
  if (!value) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return value;
}

export default function StoreProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<{ product: Product; path: string } | null>(null);
  const [cartOpenPath, setCartOpenPath] = useState<string | null>(null);
  const selectedProduct = selected && selected.path === pathname ? selected.product : null;
  const cartOpen = cartOpenPath === pathname;
  const [toast, setToast] = useState<ToastState | null>(null);

  const cartCount = countItems(cart);
  const cartSummary = useMemo(
    () => getCartSummary(cart, PRODUCTS),
    [cart],
  );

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

  const scrollToShop = useCallback(
    (focusSearch = false) => {
      if (pathname !== "/") {
        router.push("/#shop");
        return;
      }

      window.setTimeout(() => {
        document.getElementById("shop")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });

        if (focusSearch) {
          document.getElementById("catalog-search")?.focus({ preventScroll: true });
        }
      }, 40);
    },
    [pathname, router],
  );

  const shopAll = useCallback(() => {
    setSavedOnly(false);
    setCartOpenPath(null);
    scrollToShop(false);
  }, [scrollToShop]);

  const searchOpen = useCallback(() => {
    setSavedOnly(false);
    scrollToShop(true);
  }, [scrollToShop]);

  const wishlistOpen = useCallback(() => {
    setSavedOnly(true);
    scrollToShop(false);
  }, [scrollToShop]);

  const toggleSaved = useCallback(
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

  const addProduct = useCallback(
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

  const changeQuantity = useCallback((productId: string, quantity: number) => {
    const product = PRODUCTS.find((item) => item.id === productId);
    if (!product) {
      return;
    }
    setCart((current) => setQuantity(current, productId, quantity, product.stock));
  }, []);

  const removeItem = useCallback((productId: string) => {
    setCart((current) => removeFromCart(current, productId));
  }, []);

  const clearAll = useCallback(() => {
    setCart(clearCart());
  }, []);

  const openCart = useCallback(() => {
    setToast(null);
    setCartOpenPath(pathname);
  }, [pathname]);

  const openProduct = useCallback(
    (product: Product) => {
      setSelected({ product, path: pathname });
    },
    [pathname],
  );

  const selectedProductInBag = selectedProduct
    ? (cart.find((line) => line.productId === selectedProduct.id)?.quantity ?? 0)
    : 0;

  const value: StoreContextValue = {
    cart,
    wishlist,
    cartCount,
    cartSummary,
    savedOnly,
    setSavedOnly,
    addProduct,
    changeQuantity,
    removeItem,
    clearAll,
    toggleSaved,
    openProduct,
    openCart,
    shopAll,
    searchOpen,
    wishlistOpen,
  };

  return (
    <StoreContext.Provider value={value}>
      {children}

      {selectedProduct && (
        <ProductModal
          key={selectedProduct.id}
          product={selectedProduct}
          isSaved={wishlist.includes(selectedProduct.id)}
          inBag={selectedProductInBag}
          onClose={() => setSelected(null)}
          onAdd={addProduct}
          onToggleSaved={toggleSaved}
        />
      )}

      {cartOpen && (
        <CartDrawer
          cart={cart}
          products={PRODUCTS}
          summary={cartSummary}
          onClose={() => setCartOpenPath(null)}
          onChangeQuantity={changeQuantity}
          onRemove={removeItem}
          onClearCart={clearAll}
          onShopAll={shopAll}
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
    </StoreContext.Provider>
  );
}
