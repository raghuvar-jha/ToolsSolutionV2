import "server-only";

import { Prisma } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";

import { prisma } from "@/lib/prisma";

export type SuggestProduct = { slug: string; name: string; price: number };
/** `iconSlug`: the top-level category's slug, for the icon shown while the image file is missing. */
export type SuggestCategory = { slug: string; name: string; imageUrl: string | null; iconSlug: string };
export type SuggestBrand = { slug: string; name: string };
export type SearchSuggestions = { products: SuggestProduct[]; categories: SuggestCategory[]; brands: SuggestBrand[] };

/** Lower-cased letter/number runs, at most 6. These are the only things that reach to_tsquery. */
export function searchTokens(q: string): string[] {
  return (q.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).slice(0, 6);
}

/** Prefix tsquery for as-you-type matching: "power dri" → "power:* & dri:*". */
function prefixTsQuery(tokens: string[]): string {
  return tokens.map((t) => `${t}:*`).join(" & ");
}

/**
 * Typo tolerance for category and brand names, scored with strict_word_similarity (whole-word
 * extents). Measured on the seed: "boch"→Bosch 0.375, "makta"→Makita 0.44, "norten"→Norton 0.4, while the
 * noise sits at 0.2 or below ("boch"→Extension Boards 0.2, "powr"→Polycab 0.18). Plain word_similarity scores
 * Bosch and Boards both 0.4. The category and brand tables are small, so a function filter is fine. Products
 * keep the index-backed `<%` operator at pg_trgm's default 0.6, so "power" does not also match "lower".
 */
const FUZZY = 0.35;

/** Escapes LIKE wildcards so user input is matched literally. */
function likeEscape(s: string): string {
  return s.replace(/[\\%_]/g, (m) => `\\${m}`);
}

/**
 * Header search suggest (SPEC §1, /api/search/suggest). Uses the trigger-maintained
 * Product."searchVector" (name A, brand B, SKU C) and pg_trgm for typos and partial words
 * (migration 20261130140000_search_fts_trgm):
 * - products: full-text prefix match, or `q <% name` (word similarity), or SKU prefix. Ranked by ts_rank + similarity. Top 5.
 * - categories: name match (substring or fuzzy) first, then categories holding the most matching products. Top 3.
 * - brands: name match (substring or fuzzy) first, then brands with the most matching products. Top 3.
 */
export async function getSearchSuggestions(q: string): Promise<SearchSuggestions> {
  "use cache";
  cacheLife({ revalidate: 300 });
  cacheTag("search");

  const tokens = searchTokens(q);
  if (tokens.length === 0) return { products: [], categories: [], brands: [] };

  const tsq = prefixTsQuery(tokens);
  const text = tokens.join(" ");
  const contains = `%${likeEscape(text)}%`;
  const prefix = `${likeEscape(text)}%`;
  const skuPrefix = `${likeEscape(q.trim())}%`;

  // Products matching the full-text query, reused by the category and brand rankings.
  const hits = Prisma.sql`SELECT p."categoryId", p."brandId" FROM "Product" p WHERE p."searchVector" @@ to_tsquery('simple', ${tsq})`;

  const [products, categories, brands] = await Promise.all([
    prisma.$queryRaw<SuggestProduct[]>`
      SELECT p.slug, p.name, p.price
      FROM "Product" p
      WHERE p."searchVector" @@ to_tsquery('simple', ${tsq})
         OR ${text} <% p.name
         OR p.sku ILIKE ${skuPrefix}
      ORDER BY ts_rank(p."searchVector", to_tsquery('simple', ${tsq})) + word_similarity(${text}, p.name) DESC,
               p."ratingCount" DESC, p.name
      LIMIT 5`,
    prisma.$queryRaw<SuggestCategory[]>`
      WITH h AS (SELECT "categoryId", count(*)::int AS n FROM (${hits}) x GROUP BY "categoryId")
      SELECT c.slug, c.name, c."imageUrl", coalesce(parent.slug, c.slug) AS "iconSlug"
      FROM "Category" c
      LEFT JOIN "Category" parent ON parent.id = c."parentId"
      LEFT JOIN h ON h."categoryId" = c.id
      WHERE c.name ILIKE ${contains} OR strict_word_similarity(${text}, c.name) >= ${FUZZY} OR h.n > 0
      ORDER BY (c.name ILIKE ${prefix}) DESC, (c.name ILIKE ${contains} OR strict_word_similarity(${text}, c.name) >= ${FUZZY}) DESC,
               coalesce(h.n, 0) DESC, strict_word_similarity(${text}, c.name) DESC, c.name
      LIMIT 3`,
    prisma.$queryRaw<SuggestBrand[]>`
      WITH h AS (SELECT "brandId", count(*)::int AS n FROM (${hits}) x GROUP BY "brandId")
      SELECT b.slug, b.name
      FROM "Brand" b LEFT JOIN h ON h."brandId" = b.id
      WHERE b.name ILIKE ${contains} OR strict_word_similarity(${text}, b.name) >= ${FUZZY} OR h.n > 0
      ORDER BY (b.name ILIKE ${prefix}) DESC, (b.name ILIKE ${contains} OR strict_word_similarity(${text}, b.name) >= ${FUZZY}) DESC,
               coalesce(h.n, 0) DESC, strict_word_similarity(${text}, b.name) DESC, b.name
      LIMIT 3`,
  ]);

  return { products, categories, brands };
}

/**
 * /search results (DESIGN.md §8): ids of every product matching `q`, best match first. Same matching
 * as the suggest product list (full-text prefix, word similarity on the name, SKU prefix); the listing
 * applies filters and pagination on top and keeps this order for the "Relevance" sort.
 */
export async function searchProductIds(q: string): Promise<string[]> {
  "use cache";
  cacheLife({ revalidate: 300 });
  cacheTag("search");

  const tokens = searchTokens(q);
  if (tokens.length === 0) return [];
  const tsq = prefixTsQuery(tokens);
  const text = tokens.join(" ");
  const skuPrefix = `${likeEscape(q.trim())}%`;

  const rows = await prisma.$queryRaw<{ id: string }[]>`
    SELECT p.id
    FROM "Product" p
    WHERE p."searchVector" @@ to_tsquery('simple', ${tsq})
       OR ${text} <% p.name
       OR p.sku ILIKE ${skuPrefix}
    ORDER BY ts_rank(p."searchVector", to_tsquery('simple', ${tsq})) + word_similarity(${text}, p.name) DESC,
             p."ratingCount" DESC, p.name
    LIMIT 1000`;
  return rows.map((r) => r.id);
}
