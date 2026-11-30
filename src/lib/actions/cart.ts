"use server";

import { z } from "zod";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type { CartItem } from "@/lib/stores/cart";

const itemsSchema = z.array(z.object({ productId: z.string().min(1).max(40), qty: z.number().int().min(1).max(9999) })).max(100);

/** The signed-in user's server cart as browser cart items (for the merge after login). */
export async function getServerCart(): Promise<CartItem[]> {
  const session = await auth();
  if (!session?.user) return [];
  const cart = await prisma.cart.findUnique({
    where: { userId: session.user.id },
    select: {
      items: {
        select: {
          qty: true,
          product: { select: { id: true, slug: true, name: true, price: true, images: { orderBy: { position: "asc" }, take: 1, select: { url: true } } } },
        },
      },
    },
  });
  return (cart?.items ?? []).map(({ qty, product: p }) => ({ productId: p.id, slug: p.slug, name: p.name, price: p.price, imageUrl: p.images[0]?.url ?? "", qty }));
}

/** Replaces the signed-in user's server cart with the browser cart. Unknown product ids are dropped. */
export async function saveServerCart(raw: { productId: string; qty: number }[]): Promise<void> {
  const session = await auth();
  if (!session?.user) return;
  const parsed = itemsSchema.safeParse(raw);
  if (!parsed.success) return;
  const ids = parsed.data.map((i) => i.productId);
  const known = new Set((await prisma.product.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((p) => p.id));
  const items = parsed.data.filter((i) => known.has(i.productId));

  await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.upsert({ where: { userId: session.user.id }, update: {}, create: { userId: session.user.id }, select: { id: true } });
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });
    if (items.length) await tx.cartItem.createMany({ data: items.map((i) => ({ cartId: cart.id, productId: i.productId, qty: i.qty })) });
  });
}
