"use client";

import Image, { type ImageProps } from "next/image";
import { useEffect, useRef, useState } from "react";

/**
 * next/image that shows `fallback` (rendered on the server) when there is no src or the file fails
 * to load, so a missing file never shows the broken-image glyph (see pnpm images:check).
 */
export function FallbackImage({ src, alt, fallback, ...props }: Omit<ImageProps, "src"> & { src: string | null; fallback: React.ReactNode }) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  // The image can fail before hydration attaches onError.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed || !src) return <>{fallback}</>;
  return <Image {...props} ref={ref} src={src} alt={alt} onError={() => setFailed(true)} />;
}
