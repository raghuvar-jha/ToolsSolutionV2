import { type BrandSlug, brands } from "../brands";
import { clientImageUrl, productImageFor } from "./shared-images";
import type { SubCategorySlug, SubCategorySlugOf, TopCategorySlug } from "../categories";

/** Shared rules for every product of one sub-category (SPEC §5.4). */
export type ProductTypeDef = {
  /** CAT3 part of the SKU, e.g. ANC for annular cutters. */
  code: string;
  hsn: string;
  gstRate?: number;
  warrantyMonths?: number;
  unit?: string;
  /** Real attribute names for the type; each product supplies values in this order. */
  specLabels: readonly string[];
  /** One or two sentences on use, appended to every description in the type. */
  blurb: string;
};

export type ProductInput<S extends string> = {
  sub: S;
  brand: BrandSlug;
  /** Moglix-long name: {Brand} {Model} {Key spec} {Product type} {Pack}. */
  name: string;
  short: string;
  /** INR, GST inclusive, whole rupees. */
  price: number;
  /** Target discount off MRP (0.08–0.69). MRP is derived and rounded to end in 9 or 0. */
  off: number;
  /** SPEC part of the SKU, e.g. 22X50. */
  sku: string;
  specs: readonly string[];
  /** [ratingAvg, ratingCount] */
  rating: readonly [number, number];
  unit?: string;
  moq?: number;
  warrantyMonths?: number | null;
  gstRate?: number;
  best?: true;
  featured?: true;
  h24?: true;
  /** The client's own listing photo, /images/products/ts/{img}.webp. Without it the sub-category's shared photo is used. */
  img?: string;
};

export type SeedProduct = {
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
  isBestseller: boolean;
  isFeatured: boolean;
  is24hr: boolean;
  topCategorySlug: TopCategorySlug;
  categorySlug: SubCategorySlug;
  brandSlug: BrandSlug;
  specLabelCount: number;
  images: { id: string; url: string; alt: string; position: number }[];
  specs: { id: string; label: string; value: string; position: number }[];
  priceTiers: { id: string; minQty: number; price: number }[];
};

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\+/g, " plus ")
    .replace(/["″]/g, " inch ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** MRP = price / (1 - off), rounded to the nearest value ending in 9 or 0 that is above price. */
export function mrpFor(price: number, off: number): number {
  const raw = price / (1 - off);
  const base = Math.round(raw / 10) * 10;
  const candidates = [base - 10, base - 1, base, base + 9, base + 10].filter((c) => c > price);
  return candidates.reduce((best, c) => (Math.abs(c - raw) < Math.abs(best - raw) ? c : best));
}

/** SPEC §5.4 tiers: qty 10 → −4%, 50 → −8%, 100 → −12%. High-ticket items stop at 50. */
const TIERS = [
  { minQty: 10, factor: 0.96 },
  { minQty: 50, factor: 0.92 },
  { minQty: 100, factor: 0.88 },
] as const;
const HIGH_TICKET = 15000;


/** Deterministic stock so re-running the seed doesn't churn values. */
function stockFor(sku: string, price: number): number {
  let h = 0;
  for (const ch of sku) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const ceiling = price > 20000 ? 18 : price > 5000 ? 60 : price > 1000 ? 180 : 480;
  return 6 + (h % ceiling);
}

const brandCode = (slug: BrandSlug) => {
  const brand = brands.find((b) => b.slug === slug);
  if (!brand) throw new Error(`Unknown brand ${slug}`);
  return brand.code;
};

function build(top: TopCategorySlug, type: ProductTypeDef, p: ProductInput<string>): SeedProduct {
  const sku = `TS-${type.code}-${brandCode(p.brand)}-${p.sku}`;
  const hsn = type.hsn;
  const warranty = p.warrantyMonths !== undefined ? p.warrantyMonths : (type.warrantyMonths ?? null);
  const description = [
    p.short,
    type.blurb,
    warranty ? `Backed by a ${warranty}-month manufacturer warranty.` : "",
    `Ships from Noida with a GST invoice (HSN ${hsn}) and pan-India delivery.`,
  ]
    .filter(Boolean)
    .join(" ");
  const id = sku.toLowerCase();
  const tiers = p.price >= HIGH_TICKET ? TIERS.slice(0, 2) : TIERS;

  return {
    slug: slugify(p.name),
    sku,
    name: p.name,
    shortDescription: p.short,
    description,
    price: p.price,
    mrp: mrpFor(p.price, p.off),
    gstRate: p.gstRate ?? type.gstRate ?? 18,
    stock: stockFor(sku, p.price),
    moq: p.moq ?? 1,
    unit: p.unit ?? type.unit ?? "Piece",
    hsnCode: hsn,
    warrantyMonths: warranty,
    ratingAvg: p.rating[0],
    ratingCount: p.rating[1],
    isBestseller: p.best ?? false,
    isFeatured: p.featured ?? false,
    is24hr: p.h24 ?? false,
    topCategorySlug: top,
    categorySlug: p.sub as SubCategorySlug,
    brandSlug: p.brand,
    specLabelCount: type.specLabels.length,
    // The client's own photo where there is one, otherwise the sub-category's shared photo (shared-images.ts).
    images: [{ id: `${id}-img-1`, url: p.img ? clientImageUrl(p.img) : productImageFor(p.sub), alt: p.name, position: 1 }],
    specs: type.specLabels.map((label, i) => ({
      id: `${id}-spec-${i + 1}`,
      label,
      value: p.specs[i] ?? "",
      position: i + 1,
    })),
    priceTiers: tiers.map((t) => ({
      id: `${id}-tier-${t.minQty}`,
      minQty: t.minQty,
      price: Math.round(p.price * t.factor),
    })),
  };
}

/** One call per top-category file. Every sub-category of `top` must have a type definition. */
export function defineCategoryProducts<T extends TopCategorySlug>(def: {
  top: T;
  types: { [K in SubCategorySlugOf<T>]: ProductTypeDef };
  products: readonly ProductInput<NoInfer<SubCategorySlugOf<T>>>[];
}): SeedProduct[] {
  const types = def.types as Record<string, ProductTypeDef>;
  return def.products.map((p) => {
    const type = types[p.sub];
    if (!type) throw new Error(`No product type for ${p.sub}`);
    return build(def.top, type, p);
  });
}
