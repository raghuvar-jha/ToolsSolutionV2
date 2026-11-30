import type { Metadata } from "next";
import { Suspense } from "react";

import { ListingSkeleton } from "@/components/listing/ListingSkeleton";
import { ListingView } from "@/components/listing/ListingView";
import { listingHref } from "@/lib/listing";
import { parseListingParams, parseSearchQuery } from "@/lib/listing-params";
import { getListing } from "@/lib/queries/catalog";

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const q = parseSearchQuery(await searchParams);
  return {
    title: q ? `${q}: Search Results – Tools Solutions` : "Search – Tools Solutions",
    robots: { index: false, follow: true },
  };
}

/** Search results (SPEC §2): same layout as a category, ranked by relevance by default. */
export default function SearchPage(props: PageProps<"/search">) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <SearchListing searchParams={props.searchParams} />
    </Suspense>
  );
}

async function SearchListing({ searchParams }: Pick<PageProps<"/search">, "searchParams">) {
  const raw = await searchParams;
  const q = parseSearchQuery(raw);
  const filters = parseListingParams(raw, { isSearch: true, allowCategory: true });
  const result = await getListing({ kind: "search", q }, filters);
  const extra = { q };
  const opts = { isSearch: true, extra };

  return (
    <ListingView
      title={q ? `Search results for “${q}”` : "Search"}
      crumbs={[{ name: "Home", href: "/" }, { name: q ? `Search: ${q}` : "Search" }]}
      path="/search"
      isSearch
      extra={extra}
      filters={filters}
      result={result}
      categoryNav={{
        parent: null,
        items: result.facets.categories.map((c) => ({
          name: c.name,
          count: c.count,
          active: filters.category === c.slug,
          href: listingHref("/search", { ...filters, category: filters.category === c.slug ? null : c.slug, page: 1 }, opts),
        })),
      }}
      emptyTitle={q ? `No results for “${q}”` : "Type a product, category, brand or SKU in the search box"}
    />
  );
}
