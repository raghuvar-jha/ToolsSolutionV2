"use client";

import {
  Clock,
  Disc3,
  Drill,
  Flame,
  Hammer,
  HardHat,
  type LucideIcon,
  Magnet,
  PlugZap,
  Rocket,
  Ruler,
  Shapes,
  Wind,
  Zap,
} from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Shown only while a category's icon file is missing from public/ (see pnpm images:check). */
const FALLBACK: Record<string, LucideIcon> = {
  "24-hrs-delivery": Clock,
  "cutting-drilling": Drill,
  "power-tools": Zap,
  "measuring-inspection": Ruler,
  "hand-tools": Hammer,
  "safety-supplies": HardHat,
  "clamping-workholding": Magnet,
  abrasives: Disc3,
  welding: Flame,
  electricals: PlugZap,
  "ts-express": Rocket,
  pneumatics: Wind,
};

export function RailIcon({ slug, src }: { slug: string; src: string | null }) {
  const [failed, setFailed] = useState(!src);
  const ref = useRef<HTMLImageElement>(null);

  // The image can fail before hydration attaches onError; catch that case on mount.
  useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth === 0) setFailed(true);
  }, []);

  if (failed || !src) {
    const Icon = FALLBACK[slug] ?? Shapes;
    return <Icon aria-hidden size={28} strokeWidth={1.6} className="text-brand-700" />;
  }
  return (
    <Image ref={ref} src={src} alt="" width={32} height={32} onError={() => setFailed(true)} className="size-8 object-contain" />
  );
}
