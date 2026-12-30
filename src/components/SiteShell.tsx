"use client";

import Header from "./Header";
import { SiteFooter } from "./Sections";
import { usePathname } from "next/navigation";
import { useStore } from "./StoreProvider";

export default function SiteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { cartCount, wishlist, openCart, wishlistOpen, searchOpen, user } = useStore();
  const pathname = usePathname();

  // The admin area has its own layout and no customer header or footer.
  if (pathname === "/admin" || pathname?.startsWith("/admin/")) {
    return <>{children}</>;
  }

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Header
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onOpenCart={openCart}
        onOpenWishlist={wishlistOpen}
        onSearch={searchOpen}
        user={user}
      />

      {children}

      <SiteFooter />
    </>
  );
}
