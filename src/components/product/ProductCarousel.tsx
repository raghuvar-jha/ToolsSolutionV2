"use client";

import useEmblaCarousel from "embla-carousel-react";
import { Children, useCallback, useEffect, useState } from "react";

import { CarouselArrow } from "@/components/ui/CarouselArrow";
import { useNearViewport } from "@/lib/use-near-viewport";

/**
 * DESIGN.md §5.6 carousel. Embla with align start + trimSnaps; the track bleeds to the container's
 * right edge so the last visible card is clipped, as in 07-bestsellers.png. Arrows are desktop-only,
 * centred on the card, and hidden at the start/end. The viewport carries extra bottom padding (pulled
 * back with a negative margin into the section gap) so the card hover overlay is not clipped.
 *
 * `boxed` (inside a CategoryShowcase / FeaturedArrivals box, DESIGN.md §5.10): lg+ cards are 186 wide
 * with a 17px gap and 309 tall, the track is clipped 5px inside the box's right padding, and the
 * next arrow sits on the clip edge.
 */
export function ProductCarousel({ children, label, boxed = false }: { children: React.ReactNode; label: string; boxed?: boolean }) {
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
    <div ref={rootRef} role="region" aria-roledescription="carousel" aria-label={label} className={boxed ? "relative mr-[5px]" : "relative -mr-4"}>
      <div ref={viewportRef} className="-mt-3 -mb-[42px] overflow-hidden pt-3 pb-[42px]">
        <ul className={boxed ? "flex gap-4 lg:gap-[17px]" : "flex gap-4"}>
          {Children.map(children, (child) => (
            <li
              className={`relative w-[40vw] shrink-0 hover:z-10 focus-within:z-10 sm:w-[36vw] md:w-[calc((100vw-80px)/4)] ${boxed ? "lg:min-h-[309px] lg:w-[186px]" : "lg:w-[190px]"}`}
            >
              {child}
            </li>
          ))}
        </ul>
      </div>
      <CarouselArrow direction="prev" label="Previous products" hidden={!near || !canPrev} onClick={() => api?.scrollPrev()} className="top-[142px] left-0.5" />
      <CarouselArrow direction="next" label="Next products" hidden={!near || !canNext} onClick={() => api?.scrollNext()} className={boxed ? "top-[142px] right-0" : "top-[142px] right-[18px]"} />
    </div>
  );
}
