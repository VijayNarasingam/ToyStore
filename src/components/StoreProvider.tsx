"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import dynamic from "next/dynamic";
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

// Dialogs are loaded only when a shopper opens them.
const ProductModal = dynamic(() => import("./ProductModal"), { ssr: false });
const CartDrawer = dynamic(() => import("./CartDrawer"), { ssr: false });

interface ToastState {
  id: number;
  message: string;
}

export type UserRole = "customer" | "owner";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type AuthResult =
  | { ok: true; role: UserRole }
  | { ok: false; error: string };

interface StoreContextValue {
  products: Product[];
  refreshStock: () => Promise<void>;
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
  user: SessionUser | null;
  authReady: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (name: string, email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  flushCart: () => Promise<boolean>;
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
  const [stockMap, setStockMap] = useState<Record<string, number>>({});
  const products = useMemo<Product[]>(
    () =>
      PRODUCTS.map((product) =>
        typeof stockMap[product.id] === "number"
          ? { ...product, stock: stockMap[product.id] }
          : product,
      ),
    [stockMap],
  );
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [selected, setSelected] = useState<{ productId: string; path: string } | null>(null);
  const [cartOpenPath, setCartOpenPath] = useState<string | null>(null);
  const selectedProduct =
    selected && selected.path === pathname
      ? (products.find((item) => item.id === selected.productId) ?? null)
      : null;
  const cartOpen = cartOpenPath === pathname;
  const [toast, setToast] = useState<ToastState | null>(null);

  const cartCount = countItems(cart);
  const cartSummary = useMemo(
    () => getCartSummary(cart, products),
    [cart, products],
  );

  const notify = useCallback((message: string) => {
    setToast({ id: Date.now() + Math.random(), message });
  }, []);

  const refreshStock = useCallback(async () => {
    try {
      const response = await fetch("/api/stock", { cache: "no-store" });
      if (!response.ok) {
        return;
      }
      const data = (await response.json()) as { stock?: Record<string, number> };
      if (data.stock && typeof data.stock === "object") {
        setStockMap(data.stock);
      }
    } catch {
      // Keep the catalog stock when the server cannot be reached.
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadStock = async () => {
      try {
        const response = await fetch("/api/stock", { cache: "no-store" });
        if (!response.ok || cancelled) {
          return;
        }
        const data = (await response.json()) as { stock?: Record<string, number> };
        if (!cancelled && data.stock && typeof data.stock === "object") {
          setStockMap(data.stock);
        }
      } catch {
        // Keep the catalog stock when the server cannot be reached.
      }
    };

    void loadStock();
    return () => {
      cancelled = true;
    };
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

  // Load the saved account data once when the app starts.
  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const response = await fetch("/api/auth/me");
        if (!cancelled && response.ok) {
          const data = await response.json();
          setUser(data.user as SessionUser);
          setCart(Array.isArray(data.cart) ? (data.cart as CartLine[]) : []);
          setWishlist(Array.isArray(data.wishlist) ? (data.wishlist as string[]) : []);
        }
      } catch {
        // Stay as a guest when the session check cannot reach the server.
      } finally {
        if (!cancelled) {
          setAuthReady(true);
        }
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  const syncCart = useCallback(
    async (items: CartLine[], activeUser: SessionUser | null): Promise<boolean> => {
      if (!activeUser) {
        return true;
      }
      try {
        const response = await fetch("/api/cart", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items }),
        });
        if (response.ok) {
          return true;
        }
        if (response.status === 429) {
          const data = await response.json().catch(() => null);
          notify(data?.error ?? "Too many requests. Please slow down for a moment.");
        } else if (response.status === 401) {
          setUser(null);
          notify("Your session has ended. Please log in again to save your bag.");
        }
        return false;
      } catch {
        return false;
      }
    },
    [notify],
  );

  const syncWishlist = useCallback(
    async (productIds: string[], activeUser: SessionUser | null): Promise<boolean> => {
      if (!activeUser) {
        return true;
      }
      try {
        const response = await fetch("/api/wishlist", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds }),
        });
        if (response.ok) {
          return true;
        }
        if (response.status === 429) {
          const data = await response.json().catch(() => null);
          notify(data?.error ?? "Too many requests. Please slow down for a moment.");
        } else if (response.status === 401) {
          setUser(null);
          notify("Your session has ended. Please log in again to save your wishlist.");
        }
        return false;
      } catch {
        return false;
      }
    },
    [notify],
  );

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
      const product = products.find((item) => item.id === productId);
      const wasSaved = wishlist.includes(productId);
      const next = wasSaved
        ? wishlist.filter((id) => id !== productId)
        : [...wishlist, productId];

      setWishlist(next);
      void syncWishlist(next, user);

      notify(
        wasSaved
          ? `${product?.name ?? "Toy"} removed from your wishlist.`
          : `${product?.name ?? "Toy"} saved to your wishlist.`,
      );
    },
    [notify, products, syncWishlist, user, wishlist],
  );

  const addProduct = useCallback(
    (product: Product, quantity = 1) => {
      if (user?.role === "owner") {
        notify("Owner accounts cannot place orders.");
        return;
      }

      const inBag = cart.find((line) => line.productId === product.id)?.quantity ?? 0;
      const limit = getMaxQuantity(product.stock);

      if (limit <= 0) {
        notify(`${product.name} is out of stock right now.`);
        return;
      }

      if (inBag >= limit) {
        notify(
          `Bag limit reached: you can order up to ${Math.min(limit, MAX_ITEM_QUANTITY)} of this toy.`,
        );
        return;
      }

      const amountToAdd = Math.min(quantity, limit - inBag);
      const next = addToCart(cart, product.id, amountToAdd, product.stock);
      setCart(next);
      void syncCart(next, user);

      notify(
        amountToAdd === 1
          ? `${product.name} added to your bag.`
          : `${amountToAdd} × ${product.name} added to your bag.`,
      );
    },
    [cart, notify, syncCart, user],
  );

  const changeQuantity = useCallback(
    (productId: string, quantity: number) => {
      const product = products.find((item) => item.id === productId);
      if (!product) {
        return;
      }
      const next = setQuantity(cart, productId, quantity, product.stock);
      setCart(next);
      void syncCart(next, user);
    },
    [cart, products, syncCart, user],
  );

  const removeItem = useCallback(
    (productId: string) => {
      const next = removeFromCart(cart, productId);
      setCart(next);
      void syncCart(next, user);
    },
    [cart, syncCart, user],
  );

  const clearAll = useCallback(() => {
    const next = clearCart();
    setCart(next);
    void syncCart(next, user);
  }, [syncCart, user]);

  const flushCart = useCallback(
    () => syncCart(cart, user),
    [cart, syncCart, user],
  );

  const authenticate = useCallback(
    async (url: string, payload: Record<string, string>): Promise<AuthResult> => {
      try {
        const response = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          return {
            ok: false,
            error: data?.error ?? "Could not log in. Please try again.",
          };
        }

        const serverCart: CartLine[] = Array.isArray(data.cart)
          ? (data.cart as CartLine[])
          : [];
        const serverWishlist: string[] = Array.isArray(data.wishlist)
          ? (data.wishlist as string[])
          : [];

        // Merge the guest bag and wishlist into the account.
        let mergedCart = serverCart;
        for (const line of cart) {
          const product = products.find((item) => item.id === line.productId);
          if (product) {
            mergedCart = addToCart(mergedCart, line.productId, line.quantity, product.stock);
          }
        }
        const mergedWishlist = Array.from(new Set([...serverWishlist, ...wishlist]));

        const sessionUser = data.user as SessionUser;
        setUser(sessionUser);
        setCart(mergedCart);
        setWishlist(mergedWishlist);

        try {
          await Promise.all([
            fetch("/api/cart", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ items: mergedCart }),
            }),
            fetch("/api/wishlist", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productIds: mergedWishlist }),
            }),
          ]);
        } catch {
          // The in-memory cart still works; changes retry on the next edit.
        }

        return { ok: true, role: sessionUser.role === "owner" ? "owner" : "customer" };
      } catch {
        return {
          ok: false,
          error: "Could not reach the server. Check your connection and try again.",
        };
      }
    },
    [cart, products, wishlist],
  );

  const login = useCallback(
    (email: string, password: string) =>
      authenticate("/api/auth/login", { email, password }),
    [authenticate],
  );

  const signup = useCallback(
    (name: string, email: string, password: string) =>
      authenticate("/api/auth/signup", { name, email, password }),
    [authenticate],
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Clear local state even when the network call fails.
    }
    setUser(null);
    setCart([]);
    setWishlist([]);
    setToast(null);
  }, []);

  const openCart = useCallback(() => {
    setToast(null);
    setCartOpenPath(pathname);
  }, [pathname]);

  const openProduct = useCallback(
    (product: Product) => {
      setSelected({ productId: product.id, path: pathname });
    },
    [pathname],
  );

  const selectedProductInBag = selectedProduct
    ? (cart.find((line) => line.productId === selectedProduct.id)?.quantity ?? 0)
    : 0;

  const value: StoreContextValue = {
    products,
    refreshStock,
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
    user,
    authReady,
    login,
    signup,
    logout,
    flushCart,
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
          products={products}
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
