"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { CategoryId } from "@/lib/products";
import ProductCard from "./ProductCard";
import Reveal from "./Reveal";
import LazyBg from "./LazyBg";
import { useStore } from "./StoreProvider";

interface CategoryToysProps {
  categoryId: CategoryId;
  categoryName: string;
}

export default function CategoryToys({
  categoryId,
  categoryName,
}: CategoryToysProps) {
  const { products, wishlist, addProduct, toggleSaved, openProduct } = useStore();
  const categoryProducts = products.filter((product) => product.category === categoryId);

  return (
    <section className="section-shop relative overflow-hidden bg-paper py-14 md:py-20">
      <LazyBg className="shop-bg-layer" src="/images/shop-bg.webp" />
      <div className="shop-bg-scrim" aria-hidden="true" />
      <div className="wrap relative z-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-coral">Shop the aisle</p>
            <h2 className="section-title mt-3">{categoryName} toys</h2>
          </div>
          <Link href="/categories" className="btn btn-outline self-start sm:self-auto">
            <ArrowLeft size={17} aria-hidden="true" />
            All categories
          </Link>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {categoryProducts.map((product, index) => (
            <Reveal key={product.id} delayMs={index * 60} className="h-full">
              <ProductCard
                product={product}
                isSaved={wishlist.includes(product.id)}
                onToggleSaved={toggleSaved}
                onOpen={openProduct}
                onQuickAdd={(item) => addProduct(item, 1)}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
