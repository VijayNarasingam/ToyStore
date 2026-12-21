"use client";

import type { Product } from "@/lib/products";
import {
  BESTSELLER_IDS,
  FEATURED_IDS,
  PRODUCTS,
} from "@/lib/products";
import {
  BestsellersSection,
  FeaturedSection,
  OffersSection,
  TestimonialsSection,
  TrustBar,
} from "./Sections";
import Shop from "./Shop";
import Hero from "./Hero";
import { useStore } from "./StoreProvider";

const FEATURED_PRODUCTS = FEATURED_IDS.map((id) =>
  PRODUCTS.find((product) => product.id === id),
).filter((product): product is Product => product !== undefined);

const BESTSELLER_PRODUCTS = BESTSELLER_IDS.map((id) =>
  PRODUCTS.find((product) => product.id === id),
).filter((product): product is Product => product !== undefined);

export default function StoreApp() {
  const {
    wishlist,
    savedOnly,
    setSavedOnly,
    addProduct,
    toggleSaved,
    openProduct,
    shopAll,
  } = useStore();

  return (
    <main id="main-content">
      <Hero onShopAll={shopAll} />
      <TrustBar />
      <FeaturedSection
        products={FEATURED_PRODUCTS}
        wishlist={wishlist}
        onToggleSaved={toggleSaved}
        onOpen={openProduct}
        onQuickAdd={(product) => addProduct(product, 1)}
        onShopAll={shopAll}
      />
      <OffersSection onShopAll={shopAll} />
      <BestsellersSection
        products={BESTSELLER_PRODUCTS}
        wishlist={wishlist}
        onToggleSaved={toggleSaved}
        onOpen={openProduct}
        onQuickAdd={(product) => addProduct(product, 1)}
        onShopAll={shopAll}
      />
      <Shop
        products={PRODUCTS}
        wishlist={wishlist}
        savedOnly={savedOnly}
        onSavedOnlyChange={setSavedOnly}
        onToggleSaved={toggleSaved}
        onOpen={openProduct}
        onQuickAdd={(product) => addProduct(product, 1)}
      />
      <TestimonialsSection />
    </main>
  );
}
