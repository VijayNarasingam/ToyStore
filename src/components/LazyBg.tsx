"use client";

import { useEffect, useRef } from "react";

interface LazyBgProps {
  className: string;
  src: string;
}

/**
 * Decorative background layer that starts downloading its image only when the
 * section gets near the viewport. Saves bandwidth on first paint.
 */
export default function LazyBg({ className, src }: LazyBgProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) {
      return;
    }

    const show = () => {
      node.style.backgroundImage = `url("${src}")`;
    };

    if (typeof IntersectionObserver === "undefined") {
      show();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            show();
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "300px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [src]);

  return <div ref={ref} className={className} aria-hidden="true" />;
}
