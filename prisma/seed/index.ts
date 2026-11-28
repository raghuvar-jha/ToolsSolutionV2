/**
 * pnpm db:seed — idempotent seed for docs/SPEC.md §5.
 * Every row is upserted on a natural key (slug, sku, composite id) or a deterministic id, so
 * re-running updates in place. Child rows of seeded products (images, specs, price tiers) and
 * the link tables are replaced as a set so removed entries don't linger.
 */
import "./env";

import { existsSync } from "node:fs";
import path from "node:path";

import { prisma } from "../../src/lib/prisma";
import { banners } from "./data/banners";
import { brandLogoUrl, brands } from "./data/brands";
import { categoryIconUrl, categoryImageUrl, railCollections, topCategories } from "./data/categories";
import { certificates } from "./data/certificates";
import { cities, cityCategorySlugs } from "./data/cities";
import { popularSearchGroups } from "./data/popularSearches";
import { products } from "./data/products";
import { reviews } from "./data/reviews";
import { collectImageRefs } from "./images";
import { validateSeedData } from "./validate";

/** Neon's pool defaults to 10 connections; stay under it. */
const CONCURRENCY = 8;

async function inBatches<T, R>(items: readonly T[], fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += CONCURRENCY) {
    out.push(...(await Promise.all(items.slice(i, i + CONCURRENCY).map(fn))));
  }
  return out;
}

const idMap = (rows: { id: string; slug: string }[]) => new Map(rows.map((r) => [r.slug, r.id]));
const need = (map: Map<string, string>, key: string, what: string) => {
  const id = map.get(key);
  if (!id) throw new Error(`Seed bug: ${what} "${key}" was not seeded`);
  return id;
};

async function seedBrands() {
  const rows = await inBatches(brands, (b) => {
    const data = { name: b.name, logoUrl: brandLogoUrl(b.slug), isPartner: b.isPartner };
    return prisma.brand.upsert({ where: { slug: b.slug }, create: { slug: b.slug, ...data }, update: data });
  });
  return idMap(rows);
}

async function seedCategories() {
  const tops = await inBatches(
    [
      ...topCategories.map((t) => ({
        slug: t.slug,
        name: t.name,
        iconUrl: categoryIconUrl(t.slug),
        imageUrl: categoryImageUrl(t.slug),
        railOrder: t.railOrder,
        showcaseOrder: t.showcaseOrder,
        isNew: false,
        seoText: t.seoText,
      })),
      ...railCollections.map((c) => ({
        slug: c.slug,
        name: c.name,
        iconUrl: categoryIconUrl(c.slug),
        imageUrl: null,
        railOrder: c.railOrder,
        showcaseOrder: null,
        isNew: c.isNew,
        seoText: null,
      })),
    ],
    (data) => prisma.category.upsert({ where: { slug: data.slug }, create: { ...data, parentId: null }, update: { ...data, parentId: null } }),
  );
  const topIds = idMap(tops);

  const subs = await inBatches(
    topCategories.flatMap((t) => t.children.map((c) => ({ ...c, parentId: need(topIds, t.slug, "category") }))),
    (c) => {
      const data = { name: c.name, imageUrl: categoryImageUrl(c.slug), iconUrl: null, parentId: c.parentId, railOrder: null, showcaseOrder: null, isNew: false };
      return prisma.category.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data });
    },
  );
  return new Map([...topIds, ...idMap(subs)]);
}

async function seedCategoryBrands(categoryIds: Map<string, string>, brandIds: Map<string, string>) {
  const rows = topCategories.flatMap((t) =>
    t.topBrands.map((b, i) => ({ categoryId: need(categoryIds, t.slug, "category"), brandId: need(brandIds, b, "brand"), position: i + 1 })),
  );
  await prisma.$transaction([
    prisma.categoryBrand.deleteMany({ where: { categoryId: { in: [...new Set(rows.map((r) => r.categoryId))] } } }),
    prisma.categoryBrand.createMany({ data: rows }),
  ]);
}

async function seedProducts(categoryIds: Map<string, string>, brandIds: Map<string, string>) {
  const rows = await inBatches(products, (p) => {
    const data = {
      slug: p.slug,
      name: p.name,
      shortDescription: p.shortDescription,
      description: p.description,
      price: p.price,
      mrp: p.mrp,
      gstRate: p.gstRate,
      stock: p.stock,
      moq: p.moq,
      unit: p.unit,
      hsnCode: p.hsnCode,
      warrantyMonths: p.warrantyMonths,
      ratingAvg: p.ratingAvg,
      ratingCount: p.ratingCount,
      isBestseller: p.isBestseller,
      isFeatured: p.isFeatured,
      is24hr: p.is24hr,
      categoryId: need(categoryIds, p.categorySlug, "category"),
      brandId: need(brandIds, p.brandSlug, "brand"),
    };
    return prisma.product.upsert({ where: { sku: p.sku }, create: { sku: p.sku, ...data }, update: data, select: { id: true, sku: true } });
  });
  const productIds = new Map(rows.map((r) => [r.sku, r.id]));
  const ids = [...productIds.values()];
  const withProduct = <T>(sku: string, items: T[]) => items.map((it) => ({ ...it, productId: need(productIds, sku, "product") }));

  await prisma.$transaction([
    prisma.productImage.deleteMany({ where: { productId: { in: ids } } }),
    prisma.productSpec.deleteMany({ where: { productId: { in: ids } } }),
    prisma.priceTier.deleteMany({ where: { productId: { in: ids } } }),
    prisma.productImage.createMany({ data: products.flatMap((p) => withProduct(p.sku, p.images)) }),
    prisma.productSpec.createMany({ data: products.flatMap((p) => withProduct(p.sku, p.specs)) }),
    prisma.priceTier.createMany({ data: products.flatMap((p) => withProduct(p.sku, p.priceTiers)) }),
  ]);
  return productIds;
}

async function seedReviews(productIds: Map<string, string>) {
  await inBatches(reviews, ({ id, productSku, ...r }) => {
    const data = { ...r, productId: productSku ? need(productIds, productSku, "product") : null };
    return prisma.review.upsert({ where: { id }, create: { id, ...data }, update: data });
  });
}

async function seedCities(categoryIds: Map<string, string>) {
  const minPriceBySub = new Map<string, number>();
  for (const p of products) {
    minPriceBySub.set(p.categorySlug, Math.min(p.price, minPriceBySub.get(p.categorySlug) ?? Infinity));
  }

  const rows = await inBatches(cities, (c) => {
    const data = { name: c.name, position: c.position };
    return prisma.city.upsert({ where: { slug: c.slug }, create: { slug: c.slug, ...data }, update: data });
  });
  const cityIds = idMap(rows);
  const links = cities.flatMap((c, ci) =>
    cityCategorySlugs(ci).map((slug, i) => ({
      cityId: need(cityIds, c.slug, "city"),
      categoryId: need(categoryIds, slug, "category"),
      startingFrom: minPriceBySub.get(slug) ?? 0,
      position: i + 1,
    })),
  );
  await prisma.$transaction([
    prisma.cityCategory.deleteMany({ where: { cityId: { in: rows.map((r) => r.id) } } }),
    prisma.cityCategory.createMany({ data: links }),
  ]);
}

async function seedContent() {
  await inBatches(banners, ({ id, ...data }) => prisma.banner.upsert({ where: { id }, create: { id, ...data }, update: data }));
  await inBatches(certificates, ({ id, ...data }) => prisma.certificate.upsert({ where: { id }, create: { id, ...data }, update: data }));
  await inBatches(popularSearchGroups, ({ id, label, position }) =>
    prisma.popularSearchGroup.upsert({ where: { id }, create: { id, label, position }, update: { label, position } }),
  );
  await prisma.$transaction([
    prisma.popularSearchLink.deleteMany({ where: { groupId: { in: popularSearchGroups.map((g) => g.id) } } }),
    prisma.popularSearchLink.createMany({ data: popularSearchGroups.flatMap((g) => g.links.map((l) => ({ ...l, groupId: g.id }))) }),
  ]);
}

async function printCounts() {
  const counts = {
    Category: await prisma.category.count(),
    Brand: await prisma.brand.count(),
    CategoryBrand: await prisma.categoryBrand.count(),
    Product: await prisma.product.count(),
    ProductImage: await prisma.productImage.count(),
    ProductSpec: await prisma.productSpec.count(),
    PriceTier: await prisma.priceTier.count(),
    Review: await prisma.review.count(),
    City: await prisma.city.count(),
    CityCategory: await prisma.cityCategory.count(),
    Banner: await prisma.banner.count(),
    Certificate: await prisma.certificate.count(),
    PopularSearchGroup: await prisma.popularSearchGroup.count(),
    PopularSearchLink: await prisma.popularSearchLink.count(),
    Rfq: await prisma.rfq.count(),
  };
  console.table(counts);
}

async function main() {
  const errors = validateSeedData();
  if (errors.length) {
    throw new Error(`Seed data fails SPEC §5 checks:\n  - ${errors.join("\n  - ")}`);
  }

  const started = Date.now();
  const brandIds = await seedBrands();
  const categoryIds = await seedCategories();
  await seedCategoryBrands(categoryIds, brandIds);
  const productIds = await seedProducts(categoryIds, brandIds);
  await seedReviews(productIds);
  await seedCities(categoryIds);
  await seedContent();
  console.log(`Seeded in ${((Date.now() - started) / 1000).toFixed(1)}s\n`);
  await printCounts();

  const missing = new Set(
    collectImageRefs()
      .map((r) => r.url)
      .filter((url) => !existsSync(path.join(process.cwd(), "public", url))),
  );
  if (missing.size) console.warn(`\n⚠ ${missing.size} referenced image files are missing from public/. Run pnpm images:check for the list.`);
}

main()
  .catch((err: unknown) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
