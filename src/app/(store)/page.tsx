import { Bestsellers } from "@/components/sections/Bestsellers";
import { CategoryShowcase } from "@/components/sections/CategoryShowcase";
import { Certifications } from "@/components/sections/Certifications";
import { CustomerReviews } from "@/components/sections/CustomerReviews";
import { HeroCarousel } from "@/components/sections/HeroCarousel";
import { PromoBanners4 } from "@/components/sections/PromoBanners4";
import { ServiceBanners3 } from "@/components/sections/ServiceBanners3";
import { homeJsonLd, jsonLdString } from "@/lib/seo";

/** Home (DESIGN.md §1). Sections are added in §1 order as each Phase 3 step lands. */
export default function Home() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(homeJsonLd()) }} />
      {/* The visible H1 arrives with SeoContent (DESIGN.md §5.15). */}
      <h1 className="sr-only">Tools Solutions: Industrial Tools Online in India</h1>
      <HeroCarousel />
      <PromoBanners4 />
      <Bestsellers />
      <ServiceBanners3 />
      <CategoryShowcase />
      {/* FeaturedArrivals (3.8) and Partners (3.9) go here. */}
      <CustomerReviews />
      <Certifications />
    </main>
  );
}
