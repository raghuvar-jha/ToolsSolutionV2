import Link from "next/link";

import type { ProductCardData } from "@/lib/queries/home";

import { AddToCartActions } from "./AddToCartActions";
import { Price } from "./Price";
import { ProductImage } from "./ProductImage";
import { RatingRow } from "./RatingBadge";

/** Distance the text block slides up on hover: the rating row (17) plus its gap (6). */
const SLIDE = "group-hover:-translate-y-[23px] group-focus-within:-translate-y-[23px]";

/**
 * DESIGN.md §5.6. Normal: image · rating · 2-line title · price · MRP row.
 * Hover/focus (07b): rating hides, the text slides up, and a white backdrop with shadow-card-hover
 * extends 26px below the card to hold the cart + BUY NOW buttons. The extension is an overlay, so
 * the carousel never changes height.
 */
export function ProductCard({
  product,
  preload = false,
  variant = "carousel",
}: {
  product: ProductCardData;
  preload?: boolean;
  /** `grid` (listing pages, DESIGN.md §8.4): no border at rest, 10px padding, image capped at 204, "By: Brand" line. */
  variant?: "carousel" | "grid";
}) {
  const href = `/p/${product.slug}`;
  const grid = variant === "grid";
  return (
    <article className="group relative isolate h-full">
      <div
        aria-hidden
        className={`absolute inset-0 -z-10 rounded-md border bg-white ${grid ? "border-transparent" : "border-line/60"} transition-[bottom,box-shadow] duration-150 ease-out group-focus-within:-bottom-[26px] group-focus-within:shadow-card-hover group-hover:-bottom-[26px] group-hover:shadow-card-hover motion-reduce:transition-none`}
      />
      <div className={grid ? "p-2.5" : "px-[17px] pt-[17px] pb-[15px]"}>
        <div className={`relative aspect-square w-full overflow-hidden ${grid ? "max-w-[204px]" : ""}`}>
          <ProductImage
            src={product.imageUrl}
            alt={product.imageAlt}
            preload={preload}
            sizes={grid ? "(min-width: 1024px) 204px, 45vw" : "(min-width: 1024px) 156px, (min-width: 768px) 22vw, 40vw"}
          />
        </div>
        <RatingRow
          rating={product.ratingAvg}
          count={product.ratingCount}
          className="mt-2.5 transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0"
        />
        <div className={`transition-transform duration-150 ease-out motion-reduce:transition-none ${SLIDE}`}>
          <h3 className="mt-1.5 min-h-10 text-sm leading-5 text-ink-700 group-hover:text-brand-600">
            <Link href={href} className="line-clamp-2 after:absolute after:inset-0 focus:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-brand-500">
              {product.name}
            </Link>
          </h3>
          {grid && product.brandName && <p className="mt-0.5 truncate text-xs leading-4 text-ink-500">By: {product.brandName}</p>}
          <div className={grid ? "mt-2" : "mt-2.5"}>
            <Price price={product.price} mrp={product.mrp} />
          </div>
        </div>
      </div>
      <div className={`pointer-events-none invisible absolute top-[calc(100%-25px)] z-10 opacity-0 transition-opacity duration-150 group-focus-within:pointer-events-auto group-focus-within:visible group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100 ${grid ? "inset-x-2.5" : "inset-x-[17px]"}`}>
        <AddToCartActions
          moq={product.moq}
          product={{ productId: product.id, slug: product.slug, name: product.name, price: product.price, imageUrl: product.imageUrl ?? "" }}
        />
      </div>
    </article>
  );
}
