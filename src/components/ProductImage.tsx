"use client";

import { useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import type { Product } from "@/lib/products";

// The SVG fallback is only needed when a product photo fails to load.
const ProductArt = dynamic(
  () => import("./ProductArt").then((module) => module.ProductArt),
  { ssr: false },
);

interface ProductImageProps {
  product: Product;
  className?: string;
  fallbackClassName?: string;
  sizes?: string;
  priority?: boolean;
  alt?: string;
}

export default function ProductImage({
  product,
  className = "",
  fallbackClassName = "",
  sizes = "(min-width: 1280px) 380px, (min-width: 640px) 45vw, 92vw",
  priority = false,
  alt,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className="flex h-full w-full items-center justify-center p-4"
        style={{ backgroundColor: product.tint }}
      >
        <ProductArt
          kind={product.art}
          className={fallbackClassName || "h-auto w-[82%] max-w-[260px]"}
        />
      </div>
    );
  }

  return (
    <Image
      src={product.image}
      alt={alt ?? product.name}
      width={800}
      height={800}
      sizes={sizes}
      preload={priority}
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
