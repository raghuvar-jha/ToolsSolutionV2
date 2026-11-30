import { z } from "zod";

import { defaultSort, type ListingFilters, PRICE_BUCKET_IDS, RATING_OPTIONS, SORT_IDS } from "./listing";

type RawParams = Record<string, string | string[] | undefined>;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** First value of a repeated param (`?page=2&page=3` → "2"). */
const first = (v: unknown) => (Array.isArray(v) ? v[0] : v);

/** Comma-joined and/or repeated values → trimmed, de-duplicated list. */
const many = (v: unknown) =>
  [...new Set((Array.isArray(v) ? v : v === undefined ? [] : [v]).flatMap((s) => String(s).split(",")).map((s) => s.trim()).filter(Boolean))];

/**
 * Listing search params (DESIGN.md §8). Every field falls back on its own (`.catch`), so one bad value
 * (a hand-edited URL, an old link) drops that filter instead of failing the page.
 */
const schema = z.object({
  brand: z.preprocess(many, z.array(z.string().regex(SLUG)).max(24)).catch([]),
  price: z.preprocess(many, z.array(z.enum(PRICE_BUCKET_IDS))).catch([]),
  rating: z.preprocess(first, z.coerce.number().pipe(z.union(RATING_OPTIONS.map((n) => z.literal(n)))).nullable().default(null)).catch(null),
  stock: z.preprocess(first, z.literal("1").optional()).catch(undefined),
  category: z.preprocess(first, z.string().regex(SLUG).nullable().default(null)).catch(null),
  sort: z.preprocess(first, z.enum(SORT_IDS).optional()).catch(undefined),
  page: z.preprocess(first, z.coerce.number().int().min(1).max(1000).default(1)).catch(1),
});

/**
 * Parses page searchParams into ListingFilters. `relevance` is only meaningful for search, so it
 * falls back to the default elsewhere. `category` is ignored on category routes (the path is the category).
 */
export function parseListingParams(raw: RawParams, opts: { isSearch?: boolean; allowCategory?: boolean } = {}): ListingFilters {
  const isSearch = Boolean(opts.isSearch);
  const p = schema.parse(raw);
  const sort = p.sort && (p.sort !== "relevance" || isSearch) ? p.sort : defaultSort(isSearch);
  return {
    brands: p.brand,
    prices: p.price,
    rating: p.rating,
    inStock: p.stock === "1",
    category: opts.allowCategory ? p.category : null,
    sort,
    page: p.page,
  };
}

/** `q` for /search: trimmed, at most 64 characters (same limit as /api/search/suggest). */
export function parseSearchQuery(raw: RawParams): string {
  const q = first(raw.q);
  return typeof q === "string" ? q.trim().slice(0, 64) : "";
}
