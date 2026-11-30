/**
 * Listing filters shared by /c/[slug], /brands/[slug] and /search (DESIGN.md §8). Plain TS with no zod,
 * so the client filter sidebar can build URLs without pulling the parser in. Server parsing:
 * lib/listing-params.ts.
 */

export const PAGE_SIZE = 24;

/** Price buckets from 21-plp-filters.png (Moglix uses the same breaks). `max: null` is open-ended. */
export const PRICE_BUCKETS = [
  { id: "1-500", label: "₹1 - ₹500", min: 1, max: 500 },
  { id: "501-1000", label: "₹501 - ₹1,000", min: 501, max: 1000 },
  { id: "1001-2500", label: "₹1,001 - ₹2,500", min: 1001, max: 2500 },
  { id: "2501-5000", label: "₹2,501 - ₹5,000", min: 2501, max: 5000 },
  { id: "5001-10000", label: "₹5,001 - ₹10,000", min: 5001, max: 10000 },
  { id: "10001-", label: "₹10,001 & above", min: 10001, max: null },
] as const;
export type PriceBucketId = (typeof PRICE_BUCKETS)[number]["id"];
export const PRICE_BUCKET_IDS = PRICE_BUCKETS.map((b) => b.id) as [PriceBucketId, ...PriceBucketId[]];

export const RATING_OPTIONS = [4, 3] as const;
export type RatingMin = (typeof RATING_OPTIONS)[number];

export const SORTS = [
  { id: "relevance", label: "Relevance" },
  { id: "popularity", label: "Popularity" },
  { id: "price-asc", label: "Price: Low to High" },
  { id: "price-desc", label: "Price: High to Low" },
  { id: "rating", label: "Customer Rating" },
  { id: "newest", label: "Newest First" },
] as const;
export type SortId = (typeof SORTS)[number]["id"];
export const SORT_IDS = SORTS.map((s) => s.id) as [SortId, ...SortId[]];

export type ListingFilters = {
  brands: string[];
  prices: PriceBucketId[];
  rating: RatingMin | null;
  inStock: boolean;
  /** Sub-category slug; only used where the route itself isn't a category (brand store, search). */
  category: string | null;
  sort: SortId;
  page: number;
};

/** Search ranks by relevance; everywhere else the default is popularity (most reviewed). */
export const defaultSort = (isSearch: boolean): SortId => (isSearch ? "relevance" : "popularity");

export const hasActiveFilters = (f: ListingFilters) =>
  f.brands.length > 0 || f.prices.length > 0 || f.rating !== null || f.inStock || f.category !== null;

/**
 * Builds `{path}?…` for a filter state. Defaults are left out so URLs stay short and canonical-ish:
 * no `sort` when it is the default, no `page` on page 1. Multi-value params are comma-joined
 * (`brand=bosch,makita`), which also accepts the rail's single `?brand=` links. `extra` carries
 * route params that aren't filters (the search `q`).
 */
export function listingHref(path: string, f: ListingFilters, opts: { isSearch?: boolean; extra?: Record<string, string> } = {}): string {
  const sp = new URLSearchParams(opts.extra);
  if (f.category) sp.set("category", f.category);
  if (f.brands.length) sp.set("brand", [...f.brands].sort().join(","));
  if (f.prices.length) sp.set("price", PRICE_BUCKET_IDS.filter((id) => f.prices.includes(id)).join(","));
  if (f.rating !== null) sp.set("rating", String(f.rating));
  if (f.inStock) sp.set("stock", "1");
  if (f.sort !== defaultSort(Boolean(opts.isSearch))) sp.set("sort", f.sort);
  if (f.page > 1) sp.set("page", String(f.page));
  const qs = sp.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Adds the value when absent and removes it when present. */
export function toggle<T>(list: readonly T[], value: T): T[] {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}
