"use client";

import { Package } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * Square product image, object-contain on white (CLAUDE.md). Until the seeded image files exist
 * in public/ (pnpm images:check), a neutral package glyph keeps the card from showing a broken image.
 */
export function ProductImage({ src, alt, sizes, preload = false }: { src: string | null; alt: string; sizes: string; preload?: boolean }) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed || !src) {
    return (
      <div role="img" aria-label={alt} className="flex size-full items-center justify-center bg-white">
        <Package aria-hidden size={56} strokeWidth={1.2} className="text-line-strong" />
      </div>
    );
  }
  return (
    <Image
      ref={ref}
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      onError={() => setFailed(true)}
      className="object-contain transition-transform duration-150 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
    />
  );
}
