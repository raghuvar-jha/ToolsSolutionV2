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
