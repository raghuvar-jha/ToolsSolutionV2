"use client";

import useEmblaCarousel from "embla-carousel-react";
import { Children, useCallback, useEffect, useState } from "react";

import { CarouselArrow } from "@/components/ui/CarouselArrow";
import { useNearViewport } from "@/lib/use-near-viewport";

/**
 * DESIGN.md §5.14 review carousel: Embla (align start, trimSnaps), 380px cards with a 15px gap,
 * clipped at the wrapper's inner padding edge. lg+ arrows sit on the clip edges, centred on the card.
 */
export function ReviewsCarousel({ children, label }: { children: React.ReactNode; label: string }) {
  const [rootRef, near] = useNearViewport<HTMLDivElement>();
  const [viewportRef, api] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps", duration: 25, slidesToScroll: "auto", active: near });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const sync = useCallback(() => {
    if (!api) return;
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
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

  return (
    <div ref={rootRef} role="region" aria-roledescription="carousel" aria-label={label} className="relative">
      <div ref={viewportRef} className="overflow-hidden">
        <ul className="flex gap-[15px]">
          {Children.map(children, (child) => (
            <li className="w-[380px] max-w-[calc(100%-32px)] shrink-0">{child}</li>
          ))}
        </ul>
      </div>
      <CarouselArrow direction="prev" label="Previous reviews" hidden={!near || !canPrev} onClick={() => api?.scrollPrev()} className="top-[103px] left-0" />
      <CarouselArrow direction="next" label="Next reviews" hidden={!near || !canNext} onClick={() => api?.scrollNext()} className="top-[103px] right-0" />
    </div>
  );
}
