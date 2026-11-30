import { MapPin, ReceiptIndianRupee, Truck } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";

import { getBanners, getStoreBrands, type HomeBanner } from "@/lib/queries/home";

import { BannerPicture } from "./BannerPicture";

type Brand = { slug: string; name: string };

/** Card backgrounds in banner order, sampled from 08-service-banners.png (DESIGN.md §5.9). */
const SURFACES = ["bg-brand-50", "bg-brand-100", "bg-tile-3"] as const;

/**
 * Right-hand illustration drawn from data while a banner's artwork is missing. The artwork covers
 * it once the file exists. Keyed by the seeded banner id.
 */
function Illustration({ bannerId, brands }: { bannerId: string; brands: Brand[] }) {
  const circle =
    "relative flex size-20 items-center justify-center rounded-full bg-white/70 text-brand-600 shadow-card md:size-[104px] lg:size-20 xl:size-[104px]";
  const icon = "size-10 md:size-[52px] lg:size-10 xl:size-[52px]";

  switch (bannerId) {
    case "banner-service3-gst-credit":
      return (
        <div className={circle}>
          <ReceiptIndianRupee aria-hidden strokeWidth={1.5} className={icon} />
        </div>
      );
    case "banner-service3-brand-store":
      // Brand wall like the reference: a 3×3 grid of white tiles, clipped by the card's right/top/bottom edges.
      return (
        <ul className="grid -translate-y-1 grid-cols-[repeat(3,72px)] gap-2 self-start">
          {brands.map((b) => (
            <li
              key={b.slug}
              className="flex h-11 items-center justify-center truncate rounded-sm bg-white px-1.5 text-[11px] leading-none font-bold text-brand-800 uppercase shadow-card"
            >
              {b.name}
            </li>
          ))}
        </ul>
      );
    case "banner-service3-track-order":
      return (
        <div className={circle}>
          <Truck aria-hidden strokeWidth={1.5} className={icon} />
          <span className="absolute -top-1 -right-1 flex size-7 items-center justify-center rounded-full bg-brand-600 text-white">
            <MapPin aria-hidden size={14} />
          </span>
        </div>
      );
    default:
      return null;
  }
}

function ServiceCard({ banner, surface, brands }: { banner: HomeBanner; surface: string; brands: Brand[] }) {
  const img = getImageProps({
    src: banner.imageUrl,
    alt: "",
    width: 918,
    height: 300,
    sizes: "(min-width: 1024px) 33vw, 459px",
  }).props;

  return (
    <Link
      href={banner.href}
      className={`group relative flex h-[150px] items-center overflow-hidden rounded-lg ${surface} focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2`}
    >
      {/* safe centring: the brand wall is wider than this box, so it starts flush left and clips on the right like the reference. */}
      <div aria-hidden className="absolute inset-y-0 right-0 flex w-[42%] items-center justify-center-safe overflow-hidden pl-2">
        <Illustration bannerId={banner.id} brands={brands} />
      </div>
      {/* Artwork (918×300) is illustration only; the copy below stays live text (DESIGN.md §6). */}
      <BannerPicture
        desktop={img}
        className="absolute inset-0 size-full object-cover object-left transition-transform duration-150 ease-out group-hover:scale-[1.02] motion-reduce:transition-none"
      />
      <div className="relative w-[58%] pl-6">
        <h3 className="truncate text-lg leading-[22px] font-medium text-ink-700 md:text-[22px] md:leading-[26px] lg:text-lg lg:leading-[22px] xl:text-[22px] xl:leading-[26px]">
          {banner.title}
        </h3>
        {banner.subtitle && (
          <p className="mt-2 line-clamp-3 text-xs leading-[15px] text-ink-700 md:line-clamp-2 md:text-[13px] lg:line-clamp-3 lg:text-xs xl:line-clamp-2 xl:text-[13px]">
            {banner.subtitle}
          </p>
        )}
        {banner.ctaLabel && (
          <span className="mt-4 inline-flex h-7 items-center rounded-sm bg-brand-600 px-3 text-xs font-medium whitespace-nowrap text-white transition-colors duration-150 group-hover:bg-brand-700">
            {banner.ctaLabel}
          </span>
        )}
      </div>
    </Link>
  );
}

/**
 * DESIGN.md §1 #8 / §5.9: three 150px service banners on white, under Bestsellers.
 * lg+: 3 columns, 15px gap. Below lg: swipeable row of cards up to 459px wide.
 */
export async function ServiceBanners3() {
  const [banners, brands] = await Promise.all([getBanners("SERVICE3"), getStoreBrands(9)]);
  if (banners.length === 0) return null;
  return (
    <section data-section="service-banners-3" aria-label="Services" className="mx-auto mt-[70px] w-full max-w-[1440px] pb-1">
      <ul className="flex snap-x snap-mandatory scroll-px-4 gap-[15px] overflow-x-auto px-4 [scrollbar-width:none] lg:grid lg:grid-cols-3 lg:overflow-visible [&::-webkit-scrollbar]:hidden">
        {banners.map((b, i) => (
          <li key={b.id} className="w-[85%] max-w-[459px] shrink-0 snap-start lg:w-auto lg:max-w-none">
            <ServiceCard banner={b} surface={SURFACES[i % SURFACES.length] ?? SURFACES[0]}brands={brands} />
          </li>
        ))}
      </ul>
    </section>
  );
}
