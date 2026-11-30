import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { prisma } from "@/lib/prisma";

/** Live product data for cart lines: price, tiers, GST, stock and MOQ come from here, never from the browser. */
export type CartProduct = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  price: number;
  mrp: number;
  gstRate: number;
  hsnCode: string;
  stock: number;
  moq: number;
  unit: string;
  imageUrl: string | null;
  tiers: { minQty: number; price: number }[];
};

export async function getCartProducts(ids: string[]): Promise<CartProduct[]> {
  "use cache";
  cacheLife({ revalidate: 300 });
  cacheTag("catalog");

  if (ids.length === 0) return [];
  const rows = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: {
      id: true,
      slug: true,
      name: true,
      sku: true,
      price: true,
      mrp: true,
      gstRate: true,
      hsnCode: true,
      stock: true,
      moq: true,
      unit: true,
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      priceTiers: { orderBy: { minQty: "asc" }, select: { minQty: true, price: true } },
    },
  });
  return rows.map(({ images, priceTiers, ...p }) => ({ ...p, imageUrl: images[0]?.url ?? null, tiers: priceTiers }));
}
