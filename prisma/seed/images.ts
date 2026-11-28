import { banners } from "./data/banners";
import { brandLogoUrl, brands } from "./data/brands";
import { categoryIconUrl, categoryImageUrl, railCollections, topCategories } from "./data/categories";
import { certificates } from "./data/certificates";
import { products } from "./data/products";

/** Every image path the seed writes to the database, with what references it (SPEC §5.5). */
export function collectImageRefs(): { url: string; usedBy: string }[] {
  const refs: { url: string; usedBy: string }[] = [];
  const add = (url: string | null | undefined, usedBy: string) => {
    if (url) refs.push({ url, usedBy });
  };

  for (const b of brands) add(brandLogoUrl(b.slug), `brand ${b.slug}`);
  for (const c of railCollections) add(categoryIconUrl(c.slug), `category ${c.slug}`);
  for (const top of topCategories) {
    add(categoryIconUrl(top.slug), `category ${top.slug}`);
    add(categoryImageUrl(top.slug), `category ${top.slug}`);
    for (const sub of top.children) add(categoryImageUrl(sub.slug), `category ${sub.slug}`);
  }
  for (const p of products) for (const img of p.images) add(img.url, `product ${p.sku}`);
  for (const b of banners) {
    add(b.imageUrl, `banner ${b.id}`);
    add(b.mobileImageUrl, `banner ${b.id}`);
  }
  for (const c of certificates) add(c.imageUrl, `certificate ${c.id}`);
  return refs;
}
