"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, Sparkles, User, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/#shop", label: "Shop all" },
  { href: "/categories", label: "Categories" },
  { href: "/#bestsellers", label: "Bestsellers" },
  { href: "/#promise", label: "Why ToyBox" },
];

export function BrandMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect x="2" y="2" width="36" height="36" rx="12" fill="#3155F5" stroke="#172033" strokeWidth="2.5" />
      <path
        d="M20 8l3.1 7.3 8 .7-6 5.2 1.8 7.8L20 24.8 13.1 29l1.8-7.8-6-5.2 8-.7L20 8z"
        fill="#FFD43B"
        stroke="#172033"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface HeaderProps {
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onSearch: () => void;
  user: { name: string; email: string } | null;
}

export default function Header({
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onSearch,
  user,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  return (
    <>
      <div className="bg-ink text-paper">
        <div className="wrap flex h-9 items-center justify-between gap-4 font-mono text-[0.66rem] font-bold uppercase tracking-[0.13em]">
          <span className="flex items-center gap-1.5 whitespace-nowrap">
            <Sparkles size={13} className="shrink-0 text-sun" aria-hidden="true" />
            Free shipping over ₹999
          </span>
          <span className="hidden whitespace-nowrap text-sun sm:block">
            Bags over ₹1,500 save 10%
          </span>
          <span className="hidden whitespace-nowrap md:block">
            Picked for ages 0–12
          </span>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b-2 border-ink bg-cream/95 backdrop-blur-md">
        <div className="wrap flex h-[68px] items-center justify-between gap-2 sm:h-[72px] sm:gap-3">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl sm:gap-2.5"
            aria-label="ToyBox home"
            onClick={() => setMenuOpen(false)}
          >
            <BrandMark className="h-8 w-8 sm:h-9 sm:w-9" />
            <span className="font-display text-[1.45rem] font-extrabold leading-none tracking-[-0.055em] sm:text-[1.7rem]">
              toybox<span className="text-coral">.</span>
            </span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="nav-link rounded-full px-4 py-2 text-sm font-semibold text-ink/80 transition-colors hover:bg-sun/50 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <Link
              href={user ? "/account" : "/login"}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border-2 border-ink/15 px-3 text-sm font-bold transition-colors hover:border-ink hover:bg-sun/50 sm:h-11"
              aria-label={user ? `Your account, ${user.name}` : "Log in"}
            >
              <User size={18} aria-hidden="true" />
              <span className="hidden xl:inline">
                {user ? user.name.split(" ")[0] : "Log in"}
              </span>
            </Link>

            <button
              type="button"
              className="icon-btn h-10 w-10 sm:h-11 sm:w-11"
              aria-label="Search toys"
              onClick={() => {
                setMenuOpen(false);
                onSearch();
              }}
            >
              <Search size={19} aria-hidden="true" />
            </button>

            <button
              type="button"
              className="header-wishlist icon-btn h-10 w-10 sm:h-11 sm:w-11"
              aria-label={`Open wishlist, ${wishlistCount} ${wishlistCount === 1 ? "toy" : "toys"} saved`}
              onClick={() => {
                setMenuOpen(false);
                onOpenWishlist();
              }}
            >
              <Heart size={19} aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="count-dot" aria-hidden="true">
                  {wishlistCount}
                </span>
              )}
            </button>

            <button
              type="button"
              className="inline-flex h-10 items-center gap-1 rounded-full border-2 border-ink bg-ink px-2.5 text-sm font-bold text-paper transition-transform hover:-translate-y-0.5 sm:h-11 sm:gap-2 sm:px-4"
              aria-label={`Open shopping bag, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
              onClick={() => {
                setMenuOpen(false);
                onOpenCart();
              }}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="hidden sm:inline">Bag</span>
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-sun px-1.5 font-mono text-xs font-bold text-ink" aria-hidden="true">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              className="icon-btn h-10 w-10 sm:h-11 sm:w-11 lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
            </button>
          </div>
        </div>

        <div id="mobile-menu" hidden={!menuOpen} className="border-t-2 border-ink bg-cream lg:hidden">
          <nav aria-label="Mobile navigation" className="wrap flex flex-col py-3">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center justify-between rounded-2xl px-3 py-3 font-display text-xl font-bold tracking-[-0.02em] transition-colors hover:bg-sun/40"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
                <span aria-hidden="true" className="font-mono text-sm text-ink/40">
                  →
                </span>
              </Link>
            ))}
            <Link
              href={user ? "/account" : "/login"}
              className="flex items-center justify-between rounded-2xl px-3 py-3 font-display text-xl font-bold tracking-[-0.02em] transition-colors hover:bg-sun/40"
              onClick={() => setMenuOpen(false)}
            >
              {user ? `Account (${user.name.split(" ")[0]})` : "Log in"}
              <span aria-hidden="true" className="font-mono text-sm text-ink/40">
                →
              </span>
            </Link>
          </nav>
        </div>
      </header>
    </>
  );
}
