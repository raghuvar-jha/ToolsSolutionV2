import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { prisma } from "@/lib/prisma";

/** Home queries (SPEC §4): cached for an hour and tagged "home" for on-demand revalidation. */
const HOME_CACHE = { revalidate: 3600 } as const;

export type RailCategory = {
  slug: string;
  name: string;
  iconUrl: string | null;
  isNew: boolean;
  children: { slug: string; name: string; brands: { slug: string; name: string }[] }[];
};

/** CategoryRail items in rail order, each with its child categories and the brands stocked in them. */
export async function getRailCategories(): Promise<RailCategory[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  const rows = await prisma.category.findMany({
    where: { railOrder: { not: null } },
    orderBy: { railOrder: "asc" },
    select: {
      slug: true,
      name: true,
      iconUrl: true,
      isNew: true,
      children: {
        orderBy: { name: "asc" },
        select: {
          slug: true,
          name: true,
          products: { distinct: ["brandId"], select: { brand: { select: { slug: true, name: true } } } },
        },
      },
    },
  });

  return rows.map((c) => ({
    slug: c.slug,
    name: c.name,
    iconUrl: c.iconUrl,
    isNew: c.isNew,
    children: c.children.map((child) => ({
      slug: child.slug,
      name: child.name,
      brands: child.products.map((p) => p.brand).sort((a, b) => a.name.localeCompare(b.name)),
    })),
  }));
}

/** Everything a ProductCard needs (DESIGN.md §5.6). Plain values so it survives "use cache". */
export type ProductCardData = {
  id: string;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  moq: number;
  ratingAvg: number;
  ratingCount: number;
  imageUrl: string | null;
  imageAlt: string;
  /** Shown as "By: {brand}" on listing-grid cards (DESIGN.md §8). */
  brandName?: string;
};

const productCardSelect = {
  id: true,
  slug: true,
  name: true,
  price: true,
  mrp: true,
  moq: true,
  ratingAvg: true,
  ratingCount: true,
  images: { orderBy: { position: "asc" }, take: 1, select: { url: true, alt: true } },
} as const;

type ProductCardRow = {
  id: string;
  slug: string;
  name: string;
  price: number;
  mrp: number;
  moq: number;
  ratingAvg: { toNumber(): number };
  ratingCount: number;
  images: { url: string; alt: string }[];
};

function toCard(p: ProductCardRow): ProductCardData {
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
  };
}

/** Bestsellers carousel: the most-reviewed bestseller products first. */
export async function getBestsellers(limit = 14): Promise<ProductCardData[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  const rows = await prisma.product.findMany({
    where: { isBestseller: true },
    orderBy: [{ ratingCount: "desc" }, { name: "asc" }],
    take: limit,
    select: productCardSelect,
  });
  return rows.map(toCard);
}

export type HomeBanner = {
  id: string;
  title: string;
  subtitle: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  href: string;
  ctaLabel: string | null;
};

/** Active banners for one slot (HERO / PROMO4 / SERVICE3), in position order. */
export async function getBanners(slot: "HERO" | "PROMO4" | "SERVICE3"): Promise<HomeBanner[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  return prisma.banner.findMany({
    where: { slot, isActive: true },
    orderBy: { position: "asc" },
    select: { id: true, title: true, subtitle: true, imageUrl: true, mobileImageUrl: true, href: true, ctaLabel: true },
  });
}

/** Brands with the widest range first: the logo wall on the Brand Store service banner (DESIGN.md §5.9). */
export async function getStoreBrands(limit = 9): Promise<{ slug: string; name: string }[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  return prisma.brand.findMany({
    orderBy: [{ products: { _count: "desc" } }, { name: "asc" }],
    take: limit,
    select: { slug: true, name: true },
  });
}

export type ShowcaseBlock = {
  slug: string;
  name: string;
  brands: { slug: string; name: string; logoUrl: string | null }[];
  tiles: { slug: string; name: string; imageUrl: string | null }[];
  products: ProductCardData[];
};

/**
 * CategoryShowcase blocks in showcaseOrder (DESIGN.md §1 #9): each top category with its 4 top
 * brands, its 4 child categories with the widest range, and its 12 most-reviewed products.
 */
export async function getShowcaseBlocks(): Promise<ShowcaseBlock[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  const categories = await prisma.category.findMany({
    where: { showcaseOrder: { not: null } },
    orderBy: { showcaseOrder: "asc" },
    select: {
      id: true,
      slug: true,
      name: true,
      brands: { orderBy: { position: "asc" }, take: 4, select: { brand: { select: { slug: true, name: true, logoUrl: true } } } },
      children: {
        orderBy: [{ products: { _count: "desc" } }, { name: "asc" }],
        take: 4,
        select: { slug: true, name: true, imageUrl: true },
      },
    },
  });

  const products = await Promise.all(
    categories.map((c) =>
      prisma.product.findMany({
        where: { category: { parentId: c.id } },
        orderBy: [{ ratingCount: "desc" }, { name: "asc" }],
        take: 12,
        select: productCardSelect,
      }),
    ),
  );

  return categories.map((c, i) => ({
    slug: c.slug,
    name: c.name,
    brands: c.brands.map((b) => b.brand),
    tiles: c.children,
    products: (products[i] ?? []).map(toCard),
  }));
}

export type HomeReview = { id: string; author: string; rating: number; body: string; tag: string | null };

/** CustomerReviews (DESIGN.md §5.14): featured store reviews, newest first. */
export async function getFeaturedReviews(limit = 8): Promise<HomeReview[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  return prisma.review.findMany({
    where: { isFeatured: true },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    take: limit,
    select: { id: true, author: true, rating: true, body: true, tag: true },
  });
}

export type TrendingCategory = { slug: string; name: string; imageUrl: string | null };

/** "Trending Categories" on the 404 page (DESIGN.md §11.1): the first six home showcase categories. */
export async function getTrendingCategories(limit = 6): Promise<TrendingCategory[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  return prisma.category.findMany({
    where: { parentId: null, showcaseOrder: { not: null } },
    orderBy: { showcaseOrder: "asc" },
    take: limit,
    select: { slug: true, name: true, imageUrl: true },
  });
}

export type HomeCertificate = { id: string; title: string; issuer: string; imageUrl: string; validity: string };

const IST_DATE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

/** Certifications (DESIGN.md §5.13): the client's dealer certificates in position order, validity pre-formatted (no client-side date work). */
export async function getCertificates(): Promise<HomeCertificate[]> {
  "use cache";
  cacheLife(HOME_CACHE);
  cacheTag("home");

  const rows = await prisma.certificate.findMany({ orderBy: { position: "asc" } });
  return rows.map((c) => ({
    id: c.id,
    title: c.title,
    issuer: c.issuer,
    imageUrl: c.imageUrl,
    validity: `${IST_DATE.format(c.validFrom)} – ${IST_DATE.format(c.validTo)}`,
  }));
}
