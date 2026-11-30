import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ListingSkeleton } from "@/components/listing/ListingSkeleton";
import { ListingView } from "@/components/listing/ListingView";
import { listingHref } from "@/lib/listing";
import { parseListingParams } from "@/lib/listing-params";
import { getBrand, getListing } from "@/lib/queries/catalog";

export async function generateMetadata({ params }: PageProps<"/brands/[slug]">): Promise<Metadata> {
  const brand = await getBrand((await params).slug);
  if (!brand) return { title: "Brand not found – Tools Solutions" };
  return {
    title: `${brand.name} Tools: Buy Online at Best Prices – Tools Solutions`,
    description: `Shop genuine ${brand.name} tools online at Tools Solutions, Noida, with GST invoice, bulk pricing and pan-India delivery.`,
    alternates: { canonical: `/brands/${brand.slug}` },
  };
}

/** Brand store (SPEC §2): the listing layout, with the brand's sub-categories as the category filter. */
export default function BrandPage(props: PageProps<"/brands/[slug]">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <BrandListing {...props} />
    </Suspense>
  );
}

async function BrandListing({ params, searchParams }: PageProps<"/brands/[slug]">) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const brand = await getBrand(slug);
  if (!brand) notFound();

  const filters = parseListingParams(raw, { allowCategory: true });
  const result = await getListing({ kind: "brand", slug }, filters);
  const path = `/brands/${slug}`;

  return (
    <ListingView
      title={`${brand.name} Products`}
      crumbs={[{ name: "Home", href: "/" }, { name: "Brands" }, { name: brand.name }]}
      path={path}
      filters={filters}
      result={result}
      categoryNav={{
        parent: null,
        items: result.facets.categories.map((c) => ({
          name: c.name,
          count: c.count,
          active: filters.category === c.slug,
          href: listingHref(path, { ...filters, category: filters.category === c.slug ? null : c.slug, page: 1 }),
        })),
      }}
      emptyTitle={`No ${brand.name} products match these filters`}
    />
  );
}
