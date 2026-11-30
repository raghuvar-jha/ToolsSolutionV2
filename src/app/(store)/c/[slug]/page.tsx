import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ListingSkeleton } from "@/components/listing/ListingSkeleton";
import { ListingView } from "@/components/listing/ListingView";
import { hasActiveFilters } from "@/lib/listing";
import { parseListingParams } from "@/lib/listing-params";
import { getCategory, getListing } from "@/lib/queries/catalog";

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const category = await getCategory((await params).slug);
  if (!category) return { title: "Category not found – Tools Solutions" };
  return {
    title: `${category.name}: Buy Online at Best Prices – Tools Solutions`,
    description:
      category.seoText ??
      `Shop ${category.name} online at Tools Solutions, Noida. Genuine brands, GST invoice, bulk pricing and pan-India delivery.`,
    alternates: { canonical: `/c/${category.slug}` },
  };
}

/** Category listing (SPEC §2, DESIGN.md §8). params and searchParams are read inside Suspense (Cache Components). */
export default function CategoryPage(props: PageProps<"/c/[slug]">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <CategoryListing {...props} />
    </Suspense>
  );
}

async function CategoryListing({ params, searchParams }: PageProps<"/c/[slug]">) {
  const [{ slug }, raw] = await Promise.all([params, searchParams]);
  const category = await getCategory(slug);
  if (!category) notFound();

  const filters = parseListingParams(raw);
  const result = await getListing({ kind: "category", slug }, filters);
  const path = `/c/${slug}`;
  const facetCount = new Map(result.facets.categories.map((c) => [c.slug, c.count]));

  // Top category: its children with counts. Sub-category: a link up to the parent, then itself.
  const categoryNav = category.parent
    ? {
        parent: { name: category.parent.name, href: `/c/${category.parent.slug}` },
        items: [{ name: category.name, count: result.facets.categories.reduce((n, c) => n + c.count, 0), href: path, active: true }],
      }
    : {
        parent: null,
        items: category.children
          .map((c) => ({ name: c.name, count: facetCount.get(c.slug) ?? 0, href: `/c/${c.slug}`, active: false }))
          .filter((c) => c.count > 0),
      };

  const crumbs = [
    { name: "Home", href: "/" },
    ...(category.parent ? [{ name: category.parent.name, href: `/c/${category.parent.slug}` }] : []),
    { name: category.name },
  ];

  return (
    <ListingView
      title={category.name}
      crumbs={crumbs}
      path={path}
      filters={filters}
      result={result}
      categoryNav={categoryNav}
      emptyTitle={hasActiveFilters(filters) ? `No ${category.name} products match these filters` : `No ${category.name} products listed yet`}
      about={category.seoText ? { title: `About ${category.name}`, text: category.seoText } : null}
    />
  );
}
