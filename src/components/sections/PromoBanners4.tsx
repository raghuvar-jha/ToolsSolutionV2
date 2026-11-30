import { ArrowRight } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";

import { getBanners, type HomeBanner } from "@/lib/queries/home";

import { BannerPicture } from "./BannerPicture";

function PromoTile({ banner }: { banner: HomeBanner }) {
  const img = getImageProps({
    src: banner.imageUrl,
    alt: "",
    width: 684,
    height: 220,
    sizes: "(min-width: 1024px) 341px, (min-width: 768px) 50vw, 85vw",
  }).props;

  return (
    <Link
      href={banner.href}
      className="group relative block aspect-[341/110] overflow-hidden rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
    >
      {/* Brand panel from the banner's own copy (DESIGN.md §6); hidden by the artwork once it exists. */}
      <div className="bg-brand-gradient absolute inset-0 flex flex-col justify-center px-5 text-white lg:px-4 xl:px-5">
        <p className="truncate text-base leading-tight font-bold lg:text-sm xl:text-base 2xl:text-lg">{banner.title}</p>
        {banner.subtitle && <p className="mt-1 truncate text-[13px] text-brand-100 lg:text-xs xl:text-[13px]">{banner.subtitle}</p>}
        <span className="mt-2.5 inline-flex w-fit items-center gap-1.5 rounded-sm bg-white px-2.5 py-1 text-[11px] font-bold text-brand-700 uppercase lg:hidden xl:inline-flex">
          Shop now <ArrowRight aria-hidden size={12} />
        </span>
      </div>
      <BannerPicture desktop={img} className="absolute inset-0 size-full object-cover transition-transform duration-150 ease-out group-hover:scale-[1.02] motion-reduce:transition-none" />
    </Link>
  );
}

/**
 * DESIGN.md §1 #5 / §5.5: four promo banners on the surface-muted band, directly under the hero
 * (whose 15px bottom padding is the gap). lg+: 4 columns, 15px gap. md: 2×2. Mobile: swipeable row.
 */
export async function PromoBanners4() {
  const banners = await getBanners("PROMO4");
  if (banners.length === 0) return null;
  return (
    <section data-section="promo-banners-4" aria-label="Promotions" className="bg-surface-muted pb-5">
      <ul className="mx-auto flex w-full max-w-[1440px] snap-x snap-mandatory scroll-px-4 gap-[15px] overflow-x-auto px-4 [scrollbar-width:none] md:grid md:grid-cols-2 md:overflow-visible lg:grid-cols-4 [&::-webkit-scrollbar]:hidden">
        {banners.map((b) => (
          <li key={b.id} className="w-[85%] shrink-0 snap-start md:w-auto">
            <PromoTile banner={b} />
          </li>
        ))}
      </ul>
    </section>
  );
}
