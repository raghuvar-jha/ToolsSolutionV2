import { ArrowRight } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { preload } from "react-dom";

import type { HomeBanner } from "@/lib/queries/home";

import { BannerPicture } from "./BannerPicture";

/**
 * One hero slide (DESIGN.md §5.4). The brand-gradient panel is set from the banner's own title and
 * subtitle (DESIGN.md §6) and sits underneath the banner artwork. When the artwork exists it covers
 * the panel; while it is missing (pnpm images:check), BannerPicture removes itself and the panel shows.
 */
export function HeroSlide({ banner, first }: { banner: HomeBanner; first: boolean }) {
  const common = { alt: "", sizes: "(min-width: 1440px) 1408px, 100vw" };
  const desktop = getImageProps({ ...common, src: banner.imageUrl, width: 2816, height: 594, fetchPriority: first ? "high" : undefined, loading: first ? "eager" : "lazy" }).props;
  const mobile = banner.mobileImageUrl
    ? getImageProps({ ...common, src: banner.mobileImageUrl, width: 1200, height: 500, loading: first ? "eager" : "lazy" }).props
    : null;

  // SPEC §7: the first slide is the LCP image. getImageProps + <picture> emit no preload of their own,
  // so add one per art-directed source (media queries match BannerPicture's <source>).
  if (first) {
    const hint = (img: typeof desktop, media?: string) =>
      img.src && preload(img.src, { as: "image", imageSrcSet: img.srcSet, imageSizes: img.sizes, fetchPriority: "high", media });
    hint(desktop, mobile ? "(min-width: 768px)" : undefined);
    if (mobile) hint(mobile, "(max-width: 767px)");
  }

  return (
    <Link
      href={banner.href}
      className="relative block aspect-[2.4/1] w-full overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset md:aspect-[1408/297]"
    >
      <div className="bg-brand-gradient absolute inset-0 flex flex-col justify-center px-6 pb-5 text-white md:px-16 md:pb-0 xl:px-[120px]">
        <p className="hidden text-sm font-medium tracking-[0.25em] text-brand-100 uppercase xl:block">Tools Solutions</p>
        <p className="text-xl leading-tight font-bold uppercase md:text-3xl lg:text-4xl xl:mt-3 xl:text-5xl">{banner.title}</p>
        {banner.subtitle && <p className="mt-1 text-sm font-medium md:text-lg lg:text-xl xl:mt-3 xl:text-2xl">{banner.subtitle}</p>}
        <span className="mt-2 inline-flex w-fit items-center gap-2 rounded-sm bg-white px-3 py-1.5 text-xs font-bold text-brand-700 uppercase md:mt-3 md:px-4 md:py-2 lg:mt-4 xl:mt-6 xl:px-6 xl:py-3 xl:text-sm">
          Shop now <ArrowRight aria-hidden size={16} />
        </span>
      </div>
      <BannerPicture desktop={desktop} mobileSrcSet={mobile?.srcSet} className="absolute inset-0 size-full object-cover" />
    </Link>
  );
}
