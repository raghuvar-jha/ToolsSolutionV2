import Link from "next/link";

import { ProductCard } from "@/components/product/ProductCard";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { hasActiveFilters, type ListingFilters, listingHref, PAGE_SIZE } from "@/lib/listing";
import type { ListingResult } from "@/lib/queries/catalog";
import { breadcrumbJsonLd, type Crumb, jsonLdString } from "@/lib/seo";

import { type CategoryNav, FilterSidebar } from "./FilterSidebar";
import { Pagination } from "./Pagination";
import { SortSelect } from "./SortSelect";

type Props = {
  title: string;
  crumbs: Crumb[];
  path: string;
  isSearch?: boolean;
  /** Non-filter params to keep in every link (the search `q`). */
  extra?: Record<string, string>;
  filters: ListingFilters;
  result: ListingResult;
  categoryNav: CategoryNav | null;
  emptyTitle: string;
  /** Category / brand copy, shown in a card under the grid. */
  about?: { title: string; text: string } | null;
};

/**
 * DESIGN.md §8 (20-plp.png): shared by /c/[slug], /brands/[slug] and /search. Grey page, breadcrumb,
 * then a 242px filter column + 15px gap + results: H1, "Showing …" count and sort, and the product
 * grid on a white panel (4 columns at xl), with the pager under the grid.
 */
export function ListingView({ title, crumbs, path, isSearch = false, extra, filters, result, categoryNav, emptyTitle, about }: Props) {
  const { products, total, page, pageCount, facets } = result;
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);
  const hrefFor = (n: number) => listingHref(path, { ...filters, page: n }, { isSearch, extra });

  return (
    <main data-section="product-listing" className="bg-surface-muted pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumbJsonLd(crumbs)) }} />
      <div className="mx-auto w-full max-w-[1440px] px-4">
        <Breadcrumb items={crumbs} />
        <div className="flex flex-col gap-[15px] lg:flex-row lg:items-start">
          <FilterSidebar
            path={path}
            isSearch={isSearch}
            extra={extra}
            filters={filters}
            categoryNav={categoryNav}
            brands={facets.brands}
            prices={facets.prices}
            ratings={facets.ratings}
            inStock={facets.inStock}
          />

          <section aria-labelledby="listing-title" className="min-w-0 flex-1">
            <h1 id="listing-title" className="text-lg leading-6 font-medium text-ink-900">
              {title}
            </h1>
            <div className="mt-2 mb-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
              <p className="text-xs leading-4 text-ink-700" aria-live="polite">
                {total === 0 ? "No products found" : `Showing ${from}–${to} of ${total} ${total === 1 ? "Product" : "Products"}`}
              </p>
              {total > 0 && <SortSelect path={path} filters={filters} isSearch={isSearch} extra={extra} />}
            </div>

            <div className="rounded-md bg-white p-2.5 sm:p-5">
              {products.length > 0 ? (
                <>
                  <ul className="grid grid-cols-2 gap-x-2.5 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
                    {products.map((p, i) => (
                      <li key={p.id} className="relative hover:z-10 focus-within:z-10">
                        <ProductCard product={p} variant="grid" preload={i < 4} />
                      </li>
                    ))}
                  </ul>
                  <Pagination page={page} pageCount={pageCount} hrefFor={hrefFor} />
                </>
              ) : (
                <div className="flex flex-col items-center px-4 py-16 text-center">
                  <p className="text-base font-medium text-ink-900">{emptyTitle}</p>
                  {hasActiveFilters(filters) ? (
                    <>
                      <p className="mt-2 text-sm text-ink-500">Try removing a filter or two.</p>
                      <Link
                        href={listingHref(path, { ...filters, brands: [], prices: [], rating: null, inStock: false, category: null, page: 1 }, { isSearch, extra })}
                        className="mt-5 inline-flex h-9 items-center rounded-sm bg-brand-600 px-5 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1"
                      >
                        Clear filters
                      </Link>
                    </>
                  ) : (
                    <Link href="/" className="mt-5 text-sm font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                      Continue shopping
                    </Link>
                  )}
                </div>
              )}
            </div>

            {about && (
              <section aria-labelledby="listing-about" className="mt-[15px] rounded-md bg-white p-5">
                <h2 id="listing-about" className="text-base leading-6 font-medium text-ink-900">
                  {about.title}
                </h2>
                <p className="mt-2 text-xs leading-5 text-ink-600">{about.text}</p>
              </section>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
