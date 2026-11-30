"use client";

import { Package } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

const BOX = 474;
const SCALE = 3;
const PANE = { w: 600, h: 500 };
/** Lens = the part of the image the pane shows, in main-image px (200 × 167). */
const LENS = { w: PANE.w / SCALE, h: PANE.h / SCALE };

/**
 * DESIGN.md §9.2 (22-pdp.png, 22c-pdp-gallery-zoom.png): 474px main image, 58px thumbnails below
 * (10 apart, active brand-600 border), "Hover to Zoom". With a mouse at md+, a 200×167 lens follows the
 * pointer and a 600×500 pane to the right shows that area at 3×. Missing files fall back to a glyph and
 * switch zoom off, so no broken-image icon shows.
 */
export function ProductGallery({ images, name }: { images: { url: string; alt: string }[]; name: string }) {
  const [active, setActive] = useState(0);
  const [failed, setFailed] = useState<Set<number>>(() => new Set());
  const [lens, setLens] = useState<{ x: number; y: number } | null>(null);

  const img = images[active];
  const ok = Boolean(img) && !failed.has(active);
  const fail = (i: number) => setFailed((s) => new Set(s).add(i));

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !ok || !window.matchMedia("(min-width: 768px)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const k = BOX / r.width; // the box can render narrower than 474 below xl
    const x = Math.min(Math.max((e.clientX - r.left) * k - LENS.w / 2, 0), BOX - LENS.w);
    const y = Math.min(Math.max((e.clientY - r.top) * k - LENS.h / 2, 0), BOX - LENS.h);
    setLens({ x, y });
  };

  return (
    <div className="flex flex-col items-center">
      <div
        className="relative aspect-square w-full max-w-[474px] cursor-crosshair bg-white"
        onPointerMove={onMove}
        onPointerLeave={() => setLens(null)}
      >
        {ok && img ? (
          <Image
            key={img.url}
            src={img.url}
            alt={img.alt}
            fill
            preload={active === 0}
            sizes="(min-width: 768px) 474px, 100vw"
            onError={() => fail(active)}
            className="object-contain"
          />
        ) : (
          <div role="img" aria-label={img?.alt ?? name} className="flex size-full items-center justify-center">
            <Package aria-hidden size={120} strokeWidth={1} className="text-line-strong" />
          </div>
        )}
        {lens && ok && img && (
          <>
            <div
              aria-hidden
              className="pointer-events-none absolute border border-line-strong bg-ink-900/10"
              style={{ left: `${(lens.x / BOX) * 100}%`, top: `${(lens.y / BOX) * 100}%`, width: `${(LENS.w / BOX) * 100}%`, height: `${(LENS.h / BOX) * 100}%` }}
            />
            <div
              aria-hidden
              className="pointer-events-none absolute top-0 left-[calc(100%+15px)] z-30 hidden overflow-hidden border border-line bg-white shadow-card-hover md:block"
              style={{ width: PANE.w, height: PANE.h }}
            >
              <Image
                src={img.url}
                alt=""
                width={BOX * SCALE}
                height={BOX * SCALE}
                sizes={`${BOX * SCALE}px`}
                className="absolute top-0 left-0 max-w-none object-contain"
                style={{ width: BOX * SCALE, height: BOX * SCALE, transform: `translate(${-lens.x * SCALE}px, ${-lens.y * SCALE}px)` }}
              />
            </div>
          </>
        )}
      </div>

      {images.length > 1 && (
        <ul className="mt-3 flex w-full max-w-[474px] flex-wrap gap-2.5" aria-label="Product images">
          {images.map((im, i) => (
            <li key={im.url}>
              <button
                type="button"
                onClick={() => setActive(i)}
                onMouseEnter={() => setActive(i)}
                aria-label={`Show image ${i + 1} of ${images.length}`}
                aria-current={i === active ? "true" : undefined}
                className={`relative flex size-[58px] items-center justify-center overflow-hidden rounded-sm border bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${i === active ? "border-brand-600" : "border-line hover:border-brand-200"}`}
              >
                {failed.has(i) ? (
                  <Package aria-hidden size={24} strokeWidth={1.2} className="text-line-strong" />
                ) : (
                  <Image src={im.url} alt="" fill sizes="58px" onError={() => fail(i)} className="object-contain p-1" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-3.5 hidden text-xs leading-4 text-ink-500 md:block">{ok ? "Hover to Zoom" : " "}</p>
    </div>
  );
}
