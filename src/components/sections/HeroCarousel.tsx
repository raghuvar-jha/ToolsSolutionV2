import { getBanners } from "@/lib/queries/home";

import { HeroCarouselClient } from "./HeroCarouselClient";
import { HeroSlide } from "./HeroSlide";

/** DESIGN.md §1 #4 / §5.4: hero carousel + tab bar on the surface-muted band. */
export async function HeroCarousel() {
  const banners = await getBanners("HERO");
  if (banners.length === 0) return null;
  return (
    <section data-section="hero-carousel" aria-label="Featured offers" className="bg-surface-muted pt-5 pb-[15px]">
      <div className="mx-auto w-full max-w-[1440px] px-4">
        <HeroCarouselClient tabs={banners.map((b) => ({ title: b.title, subtitle: b.subtitle }))}>
          {banners.map((b, i) => (
            <HeroSlide key={b.id} banner={b} first={i === 0} />
          ))}
        </HeroCarouselClient>
      </div>
    </section>
  );
}
