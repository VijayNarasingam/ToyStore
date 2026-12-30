"use client";

import type { Product } from "@/lib/products";
import { BESTSELLER_IDS, FEATURED_IDS } from "@/lib/products";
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

export default function StoreApp() {
  const {
    products,
    wishlist,
    savedOnly,
    setSavedOnly,
    addProduct,
    toggleSaved,
    openProduct,
    shopAll,
  } = useStore();

  const featuredProducts = FEATURED_IDS.map((id) =>
    products.find((product) => product.id === id),
  ).filter((product): product is Product => product !== undefined);

  const bestsellerProducts = BESTSELLER_IDS.map((id) =>
    products.find((product) => product.id === id),
  ).filter((product): product is Product => product !== undefined);

  return (
    <main id="main-content">
      <Hero onShopAll={shopAll} />
      <TrustBar />
      <FeaturedSection
        products={featuredProducts}
        wishlist={wishlist}
        onToggleSaved={toggleSaved}
        onOpen={openProduct}
        onQuickAdd={(product) => addProduct(product, 1)}
        onShopAll={shopAll}
      />
      <OffersSection onShopAll={shopAll} />
      <BestsellersSection
        products={bestsellerProducts}
        wishlist={wishlist}
        onToggleSaved={toggleSaved}
        onOpen={openProduct}
        onQuickAdd={(product) => addProduct(product, 1)}
        onShopAll={shopAll}
      />
      <Shop
        products={products}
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
