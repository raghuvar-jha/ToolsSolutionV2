import Link from "next/link";

import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { FallbackImage } from "@/components/ui/FallbackImage";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { CategoryIcon } from "@/lib/category-icons";
import { getShowcaseBlocks, type ShowcaseBlock } from "@/lib/queries/home";

/** Tile pastels, cycled per block (DESIGN.md §2: replaces Moglix's peach/sage). */
const TILE_BG = ["bg-tile-1", "bg-tile-2", "bg-tile-3", "bg-tile-4", "bg-tile-5", "bg-tile-6"] as const;

/** Up to this many tiles + products, a block renders as one compact row (DESIGN.md §5.10). */
const COMPACT_MAX = 6;

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2";

/** "Top Brands & Related Categories": 4 brand circles on a diagonal white fade (09-category-showcase.png). */
function BrandCard({ brands }: { brands: ShowcaseBlock["brands"] }) {
  return (
    <div className="rounded-md bg-linear-to-br from-white to-white/40 pt-7 pr-5 pb-[29px] pl-[15px] xl:mt-[30px] xl:min-w-0 xl:flex-1 xl:self-start">
      <h3 className="text-sm leading-5 font-medium text-ink-700">Top Brands &amp; Related Categories</h3>
      <ul className="mt-3.5 flex gap-2 pl-[5px] md:gap-6 xl:gap-4 2xl:gap-6">
        {brands.map((b) => (
          <li key={b.slug} className="w-16 shrink-0 md:w-20">
            <Link href={`/brands/${b.slug}`} className={`group block rounded-sm text-center ${focusRing}`}>
              <span className="relative flex size-16 items-center justify-center overflow-hidden rounded-full border-2 border-surface-muted bg-white md:size-20">
                <FallbackImage
                  src={b.logoUrl}
                  alt=""
                  width={52}
                  height={52}
                  className="size-10 object-contain md:size-[52px]"
                  fallback={
                    <span aria-hidden className="px-1.5 text-[10px] leading-tight font-bold break-words text-brand-700 uppercase md:text-[11px]">
                      {b.name}
                    </span>
                  }
                />
              </span>
              <span className="mt-1.5 block truncate text-xs leading-4 text-ink-700 group-hover:text-brand-600">{b.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Child-category tile: square image box on the block's pastel, then name + "Explore Now". */
function CategoryTile({ tile, parentSlug, bg, className = "" }: { tile: ShowcaseBlock["tiles"][number]; parentSlug: string; bg: string; className?: string }) {
  return (
    <li className={className}>
      <Link href={`/c/${tile.slug}`} className={`group block rounded-md p-2.5 pb-[27px] text-center ${bg} ${focusRing}`}>
        <span className="relative block aspect-square overflow-hidden rounded-md">
          <FallbackImage
            src={tile.imageUrl}
            alt={tile.name}
            fill
            sizes="(min-width: 1440px) 187px, (min-width: 1280px) 13vw, (min-width: 768px) 22vw, 45vw"
            className="object-cover transition-transform duration-150 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
            fallback={
              // Podium backdrop like the reference tiles (DESIGN.md §6) until the 600×600 file exists.
              <span role="img" aria-label={tile.name} className="flex size-full flex-col items-center justify-center bg-radial-[at_50%_45%] from-white/90 via-white/40 to-transparent to-70%">
                <CategoryIcon slug={parentSlug} aria-hidden strokeWidth={1.25} className="size-[34%] text-brand-700" />
                <span aria-hidden className="mt-[6%] h-[7%] w-[56%] rounded-[50%] bg-white/80 shadow-card" />
              </span>
            }
          />
        </span>
        <span className="mt-1.5 block truncate text-sm leading-5 font-medium text-ink-700 group-hover:text-brand-600">{tile.name}</span>
        <span className="block text-xs leading-4 text-ink-700">Explore Now</span>
      </Link>
    </li>
  );
}

function ShowcaseBlockView({ block, index }: { block: ShowcaseBlock; index: number }) {
  const titleId = `showcase-${block.slug}-title`;
  const bg = TILE_BG[index % TILE_BG.length] ?? TILE_BG[0];
  return (
    <section aria-labelledby={titleId} className="mt-[59px]">
      <SectionHeader id={titleId} title={block.name} viewAllHref={`/c/${block.slug}`} />
      {block.tiles.length + block.products.length <= COMPACT_MAX ? (
        // Small category: one row (brands, tiles, product cards) sized to its content, no empty second row.
        <div className="rounded-md bg-surface-muted px-5 pt-5 pb-[30px]">
          <div className="flex flex-col gap-5 xl:flex-row">
            {block.brands.length > 0 && <BrandCard brands={block.brands} />}
            <ul className="grid grid-cols-2 gap-5 md:grid-cols-4 xl:flex xl:shrink-0">
              {block.tiles.map((t) => (
                <CategoryTile key={t.slug} tile={t} parentSlug={block.slug} bg={bg} className="xl:w-[207px]" />
              ))}
              {block.products.map((p) => (
                <li key={p.id} className="xl:w-[186px]">
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
      <div className="rounded-md bg-surface-muted px-5 pt-5 pb-[30px]">
        <div className="flex flex-col gap-5 xl:flex-row xl:gap-0">
          {block.brands.length > 0 && <BrandCard brands={block.brands} />}
          <ul className="grid grid-cols-2 gap-5 md:grid-cols-4 xl:w-[65%] xl:shrink-0">
            {block.tiles.map((t) => (
              <CategoryTile key={t.slug} tile={t} parentSlug={block.slug} bg={bg} />
            ))}
          </ul>
        </div>
        {block.products.length > 0 && (
          <div className="mt-10">
            <ProductCarousel label={`${block.name} products`} boxed>
              {block.products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </ProductCarousel>
          </div>
        )}
      </div>
      )}
    </section>
  );
}

/**
 * DESIGN.md §1 #9 / §5.10: one block per top category in showcaseOrder. Each block has a section
 * header and a surface-muted box holding brands + 4 category tiles, then a product carousel.
 */
export async function CategoryShowcase() {
  const blocks = await getShowcaseBlocks();
  if (blocks.length === 0) return null;
  return (
    <div data-section="category-showcase" className="mx-auto w-full max-w-[1440px] px-4">
      {/* No Suspense boundaries here: React 19 outlines large completed boundaries to the end of the
          HTML, so the page is briefly short and the footer jumps (CLS 0.022 at 390px). */}
      {blocks.map((b, i) => (
        <ShowcaseBlockView key={b.slug} block={b} index={i} />
      ))}
    </div>
  );
}
