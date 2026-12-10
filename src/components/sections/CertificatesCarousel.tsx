"use client";

import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { CarouselArrow } from "@/components/ui/CarouselArrow";
import type { HomeCertificate } from "@/lib/queries/home";
import { useNearViewport } from "@/lib/use-near-viewport";

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2";

const describe = (c: HomeCertificate) => `${c.issuer} certificate: ${c.title}, valid ${c.validity}`;

/**
 * DESIGN.md §5.13: the certificate images in a scrollable Embla row (like §5.6; arrows lg+ when the row
 * overflows, dots below lg). Clicking an image opens it full size in a native <dialog> (full viewport,
 * dimmed, click outside the certificate to close) with previous / next.
 */
export function CertificatesCarousel({ certificates }: { certificates: HomeCertificate[] }) {
  const [rootRef, near] = useNearViewport<HTMLDivElement>();
  const [viewportRef, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", duration: 25, active: near });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [snaps, setSnaps] = useState<number[]>([]);
  const [selected, setSelected] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const sync = useCallback(() => {
    if (!api) return;
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
    setSnaps(api.scrollSnapList());
    setSelected(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const frame = requestAnimationFrame(sync);
    api.on("select", sync).on("reInit", sync);
    return () => {
      cancelAnimationFrame(frame);
      api.off("select", sync).off("reInit", sync);
    };
  }, [api, sync]);

  // Open / close the native modal dialog (focus trap, Esc and top layer come with it).
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open !== null && !d.open) d.showModal();
    if (open === null && d.open) d.close();
  }, [open]);

  const step = (delta: number) => setOpen((i) => (i === null ? i : (i + delta + certificates.length) % certificates.length));
  const current = open === null ? null : certificates[open];

  return (
    <div ref={rootRef} role="region" aria-roledescription="carousel" aria-label="Certificates" className="relative">
      <div ref={viewportRef} className="overflow-hidden">
        <ul className="flex gap-5">
          {certificates.map((c, i) => (
            <li key={c.id} className="w-[440px] max-w-[85%] shrink-0">
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`View ${describe(c)}`}
                className={`block w-full overflow-hidden rounded-md border border-line bg-white p-2 transition-shadow duration-200 hover:shadow-card-hover ${focusRing}`}
              >
                <Image src={c.imageUrl} alt="" width={1600} height={1128} sizes="(min-width: 1024px) 440px, 85vw" className="h-auto w-full rounded-sm" />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <CarouselArrow direction="prev" label="Previous certificates" hidden={!near || !canPrev} onClick={() => api?.scrollPrev()} className="top-1/2 left-0 -translate-y-1/2" />
      <CarouselArrow direction="next" label="Next certificates" hidden={!near || !canNext} onClick={() => api?.scrollNext()} className="top-1/2 right-0 -translate-y-1/2" />
      {snaps.length > 1 && (
        <div className="mt-4 flex justify-center gap-2 lg:hidden">
          {snaps.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to certificate ${i + 1}`}
              aria-current={i === selected}
              onClick={() => api?.scrollTo(i)}
              className={`h-2 rounded-full transition-all ${i === selected ? "w-6 bg-brand-600" : "w-2 bg-line-strong"} ${focusRing}`}
            />
          ))}
        </div>
      )}

      <dialog
        ref={dialogRef}
        aria-label={current ? describe(current) : "Certificate"}
        onClose={() => setOpen(null)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") step(-1);
          if (e.key === "ArrowRight") step(1);
        }}
        // Full-viewport dialog that draws its own dim layer: theme colour tokens don't reach ::backdrop.
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none items-center justify-center bg-ink-900/80 p-4 open:flex md:p-10"
      >
        {current && (
          <div className="relative w-[min(92vw,1100px)] rounded-md bg-white p-2">
            <Image src={current.imageUrl} alt={describe(current)} width={1600} height={1128} sizes="92vw" className="h-auto w-full rounded-sm" />
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close certificate"
              className={`absolute -top-5 -right-5 flex size-10 items-center justify-center rounded-full bg-white text-ink-700 shadow-card-hover hover:text-brand-600 ${focusRing}`}
            >
              <X aria-hidden size={22} />
            </button>
            {certificates.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous certificate"
                  className={`absolute top-1/2 left-2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-700 shadow-arrow hover:text-brand-600 md:-left-7 ${focusRing}`}
                >
                  <ChevronLeft aria-hidden size={24} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next certificate"
                  className={`absolute top-1/2 right-2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-700 shadow-arrow hover:text-brand-600 md:-right-7 ${focusRing}`}
                >
                  <ChevronRight aria-hidden size={24} />
                </button>
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
