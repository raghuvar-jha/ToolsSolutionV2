import "server-only";

import type { Prisma } from "@prisma/client";
import { cacheLife, cacheTag } from "next/cache";

import { type ListingFilters, PAGE_SIZE, PRICE_BUCKETS, type PriceBucketId, RATING_OPTIONS, type RatingMin } from "@/lib/listing";
import { prisma } from "@/lib/prisma";

import type { ProductCardData } from "./home";
import { searchProductIds } from "./search";

/** Catalogue pages (PLP, brand store, search, PDP): cached for an hour, tagged "catalog". */
const CATALOG_CACHE = { revalidate: 3600 } as const;

/**
 * Rail collections are top-level categories with no products of their own (prisma/seed/data/categories.ts).
 * "24 hrs Delivery" lists the is24hr products. "TS Express" has no product rule yet, so it shows the empty state.
 */
const COLLECTIONS: Record<string, Prisma.ProductWhereInput> = {
  "24-hrs-delivery": { is24hr: true },
};

// ─── categories and brands ───────────────────────────────────────────────────

export type CategoryInfo = {
  id: string;
  slug: string;
  name: string;
  seoText: string | null;
  parent: { slug: string; name: string } | null;
  children: { id: string; slug: string; name: string }[];
};

export async function getCategory(slug: string): Promise<CategoryInfo | null> {
  "use cache";
  cacheLife(CATALOG_CACHE);
  cacheTag("catalog");

  return prisma.category.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      seoText: true,
      parent: { select: { slug: true, name: true } },
      children: { orderBy: { name: "asc" }, select: { id: true, slug: true, name: true } },
    },
  });
}

export type BrandInfo = { id: string; slug: string; name: string; logoUrl: string | null };

export async function getBrand(slug: string): Promise<BrandInfo | null> {
  "use cache";
  cacheLife(CATALOG_CACHE);
  cacheTag("catalog");

  return prisma.brand.findUnique({ where: { slug }, select: { id: true, slug: true, name: true, logoUrl: true } });
}

// ─── listing ─────────────────────────────────────────────────────────────────

export type ListingScope = { kind: "category"; slug: string } | { kind: "brand"; slug: string } | { kind: "search"; q: string };

export type Facet = { slug: string; name: string; count: number };

export type ListingResult = {
  products: ProductCardData[];
  total: number;
  /** Clamped to the last page when the URL asks for one past it. */
  page: number;
  pageCount: number;
  /** Counts over the whole route (category / brand / search), before the sidebar filters, as on Moglix. */
  facets: {
    categories: Facet[];
    brands: Facet[];
    prices: { id: PriceBucketId; count: number }[];
    ratings: { min: RatingMin; count: number }[];
    inStock: number;
  };
};

const cardSelect = {
  id: true,
  slug: true,
  name: true,
  price: true,
  mrp: true,
  moq: true,
  ratingAvg: true,
  ratingCount: true,
  brand: { select: { name: true } },
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
} as const satisfies Prisma.ProductSelect;

type CardRow = Prisma.ProductGetPayload<{ select: typeof cardSelect }>;

function toCard(p: CardRow): ProductCardData {
  const image = p.images[0];
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    price: p.price,
    mrp: p.mrp,
    moq: p.moq,
    ratingAvg: p.ratingAvg.toNumber(),
    ratingCount: p.ratingCount,
    imageUrl: image?.url ?? null,
    imageAlt: image?.alt ?? p.name,
    brandName: p.brand.name,
  };
}

/** The route's own product set. `rank` is the search order, used by the Relevance sort. */
async function scopeWhere(scope: ListingScope): Promise<{ where: Prisma.ProductWhereInput; rank?: string[] }> {
  if (scope.kind === "brand") return { where: { brand: { slug: scope.slug } } };
  if (scope.kind === "search") {
    const ids = await searchProductIds(scope.q);
    return { where: { id: { in: ids } }, rank: ids };
  }
  const collection = COLLECTIONS[scope.slug];
  if (collection) return { where: collection };
  // A category lists its own products plus its children's (a top category has none of its own).
  return { where: { OR: [{ category: { slug: scope.slug } }, { category: { parent: { slug: scope.slug } } }] } };
}

function filterWhere(f: ListingFilters): Prisma.ProductWhereInput[] {
  const and: Prisma.ProductWhereInput[] = [];
  if (f.category) and.push({ category: { slug: f.category } });
  if (f.brands.length) and.push({ brand: { slug: { in: f.brands } } });
  if (f.prices.length) {
    const buckets = PRICE_BUCKETS.filter((b) => f.prices.includes(b.id));
    and.push({ OR: buckets.map((b) => ({ price: b.max === null ? { gte: b.min } : { gte: b.min, lte: b.max } })) });
  }
  if (f.rating !== null) and.push({ ratingAvg: { gte: f.rating } });
  if (f.inStock) and.push({ stock: { gt: 0 } });
  return and;
}

function orderBy(sort: ListingFilters["sort"]): Prisma.ProductOrderByWithRelationInput[] {
  switch (sort) {
    case "price-asc":
      return [{ price: "asc" }, { name: "asc" }];
    case "price-desc":
      return [{ price: "desc" }, { name: "asc" }];
    case "rating":
      return [{ ratingAvg: "desc" }, { ratingCount: "desc" }, { name: "asc" }];
    case "newest":
      return [{ createdAt: "desc" }, { name: "asc" }];
    default:
      return [{ ratingCount: "desc" }, { name: "asc" }];
  }
}

function countBy<T>(rows: T[], key: (r: T) => { slug: string; name: string }): Facet[] {
  const map = new Map<string, Facet>();
  for (const r of rows) {
    const k = key(r);
    const f = map.get(k.slug) ?? { ...k, count: 0 };
    f.count++;
    map.set(k.slug, f);
  }
  return [...map.values()];
}

/**
 * One listing page (DESIGN.md §8): the route's products filtered by the sidebar, sorted, and cut into
 * pages of 24, plus the sidebar facet counts.
 */
export async function getListing(scope: ListingScope, f: ListingFilters): Promise<ListingResult> {
  "use cache";
  cacheLife(CATALOG_CACHE);
  cacheTag("catalog");

  const { where: base, rank } = await scopeWhere(scope);
  const where: Prisma.ProductWhereInput = { AND: [base, ...filterWhere(f)] };

  const [facetRows, total] = await Promise.all([
    prisma.product.findMany({
      where: base,
      select: {
        price: true,
        ratingAvg: true,
        stock: true,
        brand: { select: { slug: true, name: true } },
        category: { select: { slug: true, name: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(f.page, pageCount);
  const skip = (page - 1) * PAGE_SIZE;

  let rows: CardRow[];
  if (f.sort === "relevance" && rank) {
    // Keep the search ranking: filter in the DB, order by rank here, then load just this page's cards.
    const position = new Map(rank.map((id, i) => [id, i]));
    const ids = (await prisma.product.findMany({ where, select: { id: true } }))
      .map((r) => r.id)
      .sort((a, b) => (position.get(a) ?? 0) - (position.get(b) ?? 0))
      .slice(skip, skip + PAGE_SIZE);
    const cards = await prisma.product.findMany({ where: { id: { in: ids } }, select: cardSelect });
    const byId = new Map(cards.map((c) => [c.id, c]));
    rows = ids.flatMap((id) => byId.get(id) ?? []);
  } else {
    rows = await prisma.product.findMany({ where, orderBy: orderBy(f.sort), skip, take: PAGE_SIZE, select: cardSelect });
  }

  const byName = (a: Facet, b: Facet) => a.name.localeCompare(b.name);
  return {
    products: rows.map(toCard),
    total,
    page,
    pageCount,
    facets: {
      categories: countBy(facetRows, (r) => r.category).sort(byName),
      brands: countBy(facetRows, (r) => r.brand).sort((a, b) => b.count - a.count || byName(a, b)),
      prices: PRICE_BUCKETS.map((b) => ({
        id: b.id,
        count: facetRows.filter((r) => r.price >= b.min && (b.max === null || r.price <= b.max)).length,
      })),
      ratings: RATING_OPTIONS.map((min) => ({ min, count: facetRows.filter((r) => r.ratingAvg.toNumber() >= min).length })),
      inStock: facetRows.filter((r) => r.stock > 0).length,
    },
  };
}

// ─── product detail ──────────────────────────────────────────────────────────

export type ProductReview = {
  id: string;
  author: string;
  city: string | null;
  company: string | null;
  rating: number;
  title: string | null;
  body: string;
  /** ISO date, so it survives "use cache" serialisation. */
  createdAt: string;
};

export type ProductDetail = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  price: number;
  mrp: number;
  gstRate: number;
  stock: number;
  moq: number;
  unit: string;
  hsnCode: string;
  warrantyMonths: number | null;
  ratingAvg: number;
  ratingCount: number;
  is24hr: boolean;
  category: { id: string; slug: string; name: string; parent: { slug: string; name: string } | null };
  brand: { slug: string; name: string };
  images: { url: string; alt: string }[];
  specs: { label: string; value: string }[];
  priceTiers: { minQty: number; price: number }[];
  reviews: ProductReview[];
  /** Review rows per star, index 0 = 1★ … 4 = 5★. */
  histogram: [number, number, number, number, number];
};

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife(CATALOG_CACHE);
  cacheTag("catalog");

  const p = await prisma.product.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      sku: true,
      name: true,
      shortDescription: true,
      description: true,
      price: true,
      mrp: true,
      gstRate: true,
      stock: true,
      moq: true,
      unit: true,
      hsnCode: true,
      warrantyMonths: true,
      ratingAvg: true,
      ratingCount: true,
      is24hr: true,
      category: { select: { id: true, slug: true, name: true, parent: { select: { slug: true, name: true } } } },
      brand: { select: { slug: true, name: true } },
      images: { orderBy: { position: "asc" }, select: { url: true, alt: true } },
      specs: { orderBy: { position: "asc" }, select: { label: true, value: true } },
      priceTiers: { orderBy: { minQty: "asc" }, select: { minQty: true, price: true } },
      reviews: {
        orderBy: [{ createdAt: "desc" }, { id: "asc" }],
        select: { id: true, author: true, city: true, company: true, rating: true, title: true, body: true, createdAt: true },
      },
    },
  });
  if (!p) return null;

  const histogram: ProductDetail["histogram"] = [0, 0, 0, 0, 0];
  for (const r of p.reviews) {
    const i = Math.min(5, Math.max(1, r.rating)) - 1;
    histogram[i as 0 | 1 | 2 | 3 | 4]++;
  }

  return {
    ...p,
    ratingAvg: p.ratingAvg.toNumber(),
    reviews: p.reviews.map((r) => ({ ...r, createdAt: r.createdAt.toISOString() })),
    histogram,
  };
}

/** "Similar Products": the most-reviewed other products in the same sub-category, then the same top category. */
export async function getSimilarProducts(productId: string, categoryId: string, limit = 12): Promise<ProductCardData[]> {
  "use cache";
  cacheLife(CATALOG_CACHE);
  cacheTag("catalog");

  const sameCategory = await prisma.product.findMany({
    where: { categoryId, id: { not: productId } },
    orderBy: [{ ratingCount: "desc" }, { name: "asc" }],
    take: limit,
    select: cardSelect,
  });
  if (sameCategory.length >= limit) return sameCategory.map(toCard);

  const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { parentId: true } });
  const siblings = category?.parentId
    ? await prisma.product.findMany({
        where: { category: { parentId: category.parentId }, categoryId: { not: categoryId } },
        orderBy: [{ ratingCount: "desc" }, { name: "asc" }],
        take: limit - sameCategory.length,
        select: cardSelect,
      })
    : [];
  return [...sameCategory, ...siblings].map(toCard);
}
