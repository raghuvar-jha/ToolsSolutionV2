import { banners } from "./data/banners";
import { brands } from "./data/brands";
import { railCollections, topCategories } from "./data/categories";
import { certificates } from "./data/certificates";
import { cities, cityCategorySlugs } from "./data/cities";
import { popularSearchGroups } from "./data/popularSearches";
import { products } from "./data/products";
import { REVIEW_TAGS, reviews } from "./data/reviews";

/** Same formula the storefront uses (CLAUDE.md coding conventions). */
const discountPct = (mrp: number, price: number) => Math.round(((mrp - price) / mrp) * 100);

const BANNED = /\b(lorem|ipsum|sample|test|dummy|placeholder|tbd|todo)\b|\bproduct \d+\b/i;
const SKU_FORMAT = /^TS-[A-Z]{3}-[A-Z0-9]{3}-[A-Z0-9]+$/;

/** Checks the seed data against docs/SPEC.md §5. Returns human-readable problems; empty means valid. */
export function validateSeedData(): string[] {
  const errors: string[] = [];
  const check = (ok: boolean, msg: string) => {
    if (!ok) errors.push(msg);
  };
  const count = <T>(xs: readonly T[], f: (x: T) => boolean) => xs.filter(f).length;

  // §5.1 volumes
  const subs = topCategories.flatMap((t) => t.children.map((c) => ({ ...c, top: t.slug })));
  check(topCategories.length === 10, `expected 10 top categories, got ${topCategories.length}`);
  check(subs.length >= 45 && subs.length <= 55, `expected ≈50 sub-categories, got ${subs.length}`);
  check(new Set([...topCategories.map((t) => t.slug), ...subs.map((s) => s.slug), ...railCollections.map((c) => c.slug)]).size ===
    topCategories.length + subs.length + railCollections.length, "category slugs are not unique");
  check(brands.length === 24, `expected 24 brands, got ${brands.length}`);
  check(count(brands, (b) => b.isPartner) === 6, "expected 6 partner brands");
  check(new Set(brands.map((b) => b.code)).size === brands.length, "brand codes are not unique");
  const railOrders = [...topCategories.map((t) => t.railOrder), ...railCollections.map((c) => c.railOrder)].filter((r) => r !== null);
  check(railOrders.length === 11 && new Set(railOrders).size === 11, "rail must have 11 unique positions (DESIGN.md §5.3)");

  check(products.length === 148, `expected 148 products, got ${products.length}`);
  for (const top of topCategories) {
    const n = count(products, (p) => p.topCategorySlug === top.slug);
    check(n >= 12, `${top.slug} has ${n} products, needs ≥12`);
  }
  for (const sub of subs) check(products.some((p) => p.categorySlug === sub.slug), `sub-category ${sub.slug} has no products`);

  const best = products.filter((p) => p.isBestseller);
  check(best.length === 14, `expected 14 bestsellers, got ${best.length}`);
  check(new Set(best.map((p) => p.topCategorySlug)).size >= 8, "bestsellers are not spread across categories");
  check(count(products, (p) => p.isFeatured) === 12, `expected 12 featured, got ${count(products, (p) => p.isFeatured)}`);
  check(count(products, (p) => p.is24hr) === 30, `expected 30 is24hr, got ${count(products, (p) => p.is24hr)}`);

  // §5.4 per-product rules
  check(new Set(products.map((p) => p.sku)).size === products.length, "SKUs are not unique");
  check(new Set(products.map((p) => p.slug)).size === products.length, "product slugs are not unique");
  for (const p of products) {
    const at = p.sku;
    check(SKU_FORMAT.test(p.sku), `${at}: SKU must match TS-{CAT3}-{BRAND3}-{SPEC}`);
    check(p.name.startsWith(brands.find((b) => b.slug === p.brandSlug)?.name ?? "\0"), `${at}: name must start with the brand`);
    check(p.price >= 149 && p.price <= 48999, `${at}: price ₹${p.price} outside ₹149–₹48,999`);
    check(p.mrp % 10 === 0 || p.mrp % 10 === 9, `${at}: MRP ₹${p.mrp} must end in 9 or 0`);
    const d = discountPct(p.mrp, p.price);
    check(d >= 8 && d <= 69, `${at}: discount ${d}% outside 8–69%`);
    check(p.ratingAvg >= 3.9 && p.ratingAvg <= 5, `${at}: rating ${p.ratingAvg} outside 3.9–5.0`);
    check(Number.isInteger(p.ratingAvg * 10), `${at}: rating must have one decimal`);
    check(p.ratingCount >= 1 && p.ratingCount <= 240, `${at}: rating count ${p.ratingCount} outside 1–240`);
    if (p.isBestseller) check(p.ratingAvg >= 4.3, `${at}: bestseller rating must be ≥4.3`);
    check(p.specs.length >= 6 && p.specs.length <= 10, `${at}: needs 6–10 specs, has ${p.specs.length}`);
    check(p.specs.every((s) => s.value.trim() !== ""), `${at}: spec values missing (expected ${p.specLabelCount})`);
    check(p.images.length === 1 && /^\/images\/products\/(shared|ts)\/[a-z0-9-]+\.webp$/.test(p.images[0]!.url), `${at}: needs its one product photo`);
    check(p.priceTiers.length >= 2 && p.priceTiers.length <= 3, `${at}: needs 2–3 price tiers`);
    check(p.priceTiers.every((t, i, a) => t.price < (a[i - 1]?.price ?? p.price)), `${at}: tier prices must decrease`);
    check(/^\d{4}$/.test(p.hsnCode), `${at}: HSN must be 4 digits`);
  }

  // Reviews
  for (const p of best) {
    const n = count(reviews, (r) => r.productSku === p.sku);
    check(n >= 3 && n <= 8, `${p.sku}: bestseller needs 3–8 reviews, has ${n}`);
  }
  for (const r of reviews) {
    if (r.productSku) check(best.some((p) => p.sku === r.productSku), `review ${r.id}: ${r.productSku} is not a bestseller`);
    check(r.rating >= 1 && r.rating <= 5, `review ${r.id}: rating out of range`);
    check(r.tag === null || (REVIEW_TAGS as readonly string[]).includes(r.tag), `review ${r.id}: unknown tag ${r.tag}`);
  }
  check(count(reviews, (r) => r.isFeatured) === 10, "expected 10 featured home reviews");
  check(new Set(reviews.map((r) => r.id)).size === reviews.length, "review ids are not unique");

  // Cities
  check(cities.length === 15, `expected 15 cities, got ${cities.length}`);
  cities.forEach((c, i) => {
    const slugs = cityCategorySlugs(i);
    check(slugs.length === 10 && new Set(slugs).size === 10, `${c.slug}: needs 10 unique categories`);
  });

  // Banners, certificates, popular searches
  for (const [slot, n] of [["HERO", 3], ["PROMO4", 4], ["SERVICE3", 3]] as const) {
    check(count(banners, (b) => b.slot === slot) === n, `expected ${n} ${slot} banners`);
  }
  check(certificates.length === 3, "expected 3 certificates");
  check(popularSearchGroups.length === 16, `expected 16 popular search groups, got ${popularSearchGroups.length}`);
  for (const g of popularSearchGroups) check(g.links.length >= 6 && g.links.length <= 8, `${g.id}: needs 6–8 links, has ${g.links.length}`);

  // No placeholder copy anywhere (CLAUDE.md golden rule 2)
  const strings = JSON.stringify({ brands, topCategories, railCollections, products, reviews, cities, banners, certificates, popularSearchGroups });
  const hit = strings.match(BANNED);
  check(!hit, `placeholder-like text found: "${hit?.[0]}"`);

  return errors;
}
