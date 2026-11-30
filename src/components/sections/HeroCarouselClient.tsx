"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useState } from "react";

type Tab = { title: string; subtitle: string | null };

const arrow =
  "absolute top-1/2 z-10 hidden size-[34px] -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink-900 shadow-arrow hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:flex";

/**
 * DESIGN.md §5.4 interactivity: Embla loop with 5s autoplay (paused on hover/focus, off with
 * prefers-reduced-motion), arrows, indicator pills, and the tab bar that follows the active slide.
 */
export function HeroCarouselClient({ children, tabs }: { children: React.ReactNode; tabs: Tab[] }) {
  const [autoplay] = useState(() =>
    Autoplay({
      delay: 5000,
      stopOnMouseEnter: true,
      stopOnInteraction: false,
      active: typeof window === "undefined" || !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    }),
  );
  const [viewportRef, api] = useEmblaCarousel({ loop: true, duration: 25 }, [autoplay]);
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => {
    if (api) setSelected(api.selectedScrollSnap());
  }, [api]);

  useEffect(() => {
    if (!api) return;
    api.on("select", onSelect).on("reInit", onSelect);
    return () => {
      api.off("select", onSelect).off("reInit", onSelect);
    };
  }, [api, onSelect]);

  const slides = Children.toArray(children);

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Offers">
      <div className="relative overflow-hidden rounded-md md:rounded-b-none">
        <div ref={viewportRef} className="overflow-hidden">
          <div className="flex">
            {slides.map((slide, i) => (
              <div key={i} role="group" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`} className="min-w-0 shrink-0 grow-0 basis-full">
                {slide}
              </div>
            ))}
          </div>
        </div>

        <button type="button" aria-label="Previous offer" onClick={() => api?.scrollPrev()} className={`${arrow} left-4`}>
          <ChevronLeft aria-hidden size={20} strokeWidth={2.25} />
        </button>
        <button type="button" aria-label="Next offer" onClick={() => api?.scrollNext()} className={`${arrow} right-4`}>
          <ChevronRight aria-hidden size={20} strokeWidth={2.25} />
        </button>

        <div className="absolute inset-x-0 bottom-0.5 flex justify-center md:bottom-[5px]">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to offer ${i + 1}`}
              aria-current={i === selected}
              onClick={() => api?.scrollTo(i)}
              className="group flex h-6 items-center px-[4.5px] focus:outline-none"
            >
              {/* 4px pill inside a 24px-tall target (WCAG 2.5.8); targets touch, so the pills sit 9px apart. */}
              <span
                aria-hidden
                className={`block h-1 rounded-full transition-[width,background-color] duration-200 group-focus-visible:ring-2 group-focus-visible:ring-brand-500 ${i === selected ? "w-[35px] bg-ink-900" : "w-[15px] bg-white"}`}
              />
            </button>
          ))}
        </div>
      </div>

      <div role="tablist" aria-label="Offers" className="hidden h-[54px] overflow-hidden rounded-b-md bg-white md:grid" style={{ gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))` }}>
        {tabs.map((t, i) => {
          const active = i === selected;
          return (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => api?.scrollTo(i)}
              className={`relative flex flex-col items-center px-2 pt-[9px] text-xs leading-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset ${i > 0 ? "border-l border-surface-muted" : ""} ${active ? "text-brand-600" : "text-ink-700 hover:text-brand-600"}`}
            >
              <span className="max-w-full truncate font-medium uppercase">{t.title}</span>
              {t.subtitle && <span className="max-w-full truncate">{t.subtitle}</span>}
              <span aria-hidden className={`absolute inset-x-0 bottom-0 h-0.5 bg-brand-600 ${active ? "opacity-100" : "opacity-0"}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
