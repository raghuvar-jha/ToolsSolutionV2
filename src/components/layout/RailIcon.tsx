"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { CategoryIcon } from "@/lib/category-icons";

/** Category rail icon; falls back to the category's lucide icon while the file is missing. */
export function RailIcon({ slug, src }: { slug: string; src: string | null }) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  // The image can fail before hydration attaches onError; catch that case on mount.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed || !src) {
    return <CategoryIcon slug={slug} aria-hidden size={28} strokeWidth={1.6} className="text-brand-700" />;
  }
  return (
    <Image ref={ref} src={src} alt="" width={32} height={32} onError={() => setFailed(true)} className="size-8 object-contain" />
  );
}
