"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Product } from "@/lib/products";
import ProductCard from "./ProductCard";
import { useStore } from "./StoreProvider";

interface CategoryToysProps {
  products: readonly Product[];
  categoryName: string;
}

export default function CategoryToys({
  products,
  categoryName,
}: CategoryToysProps) {
  const { wishlist, addProduct, toggleSaved, openProduct } = useStore();

  return (
    <section className="bg-paper py-14 md:py-20">
      <div className="wrap">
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
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isSaved={wishlist.includes(product.id)}
              onToggleSaved={toggleSaved}
              onOpen={openProduct}
              onQuickAdd={(item) => addProduct(item, 1)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
