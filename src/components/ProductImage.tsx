"use client";

import { useState } from "react";
import type { Product } from "@/lib/products";
import { ProductArt } from "./ProductArt";

interface ProductImageProps {
  product: Product;
  className?: string;
  fallbackClassName?: string;
  priority?: boolean;
  alt?: string;
}

export default function ProductImage({
  product,
  className = "",
  fallbackClassName = "",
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
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={product.image}
      alt={alt ?? product.name}
      width={800}
      height={800}
      loading={priority ? "eager" : "lazy"}
      decoding={priority ? "sync" : "async"}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
