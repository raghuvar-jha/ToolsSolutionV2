import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getBestsellers } from "@/lib/queries/home";

/** DESIGN.md §1 #7 / §5.6: BESTSELLERS title + 14-card product carousel. */
export async function Bestsellers() {
  const products = await getBestsellers(14);
  if (products.length === 0) return null;
  return (
    <section data-section="bestsellers" aria-labelledby="bestsellers-title" className="mx-auto mt-[37.5px] w-full max-w-[1440px] px-4">
      <SectionHeader id="bestsellers-title" title="Bestsellers" />
      <ProductCarousel label="Bestsellers">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </ProductCarousel>
    </section>
  );
}
