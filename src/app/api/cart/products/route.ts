import { type NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getCartProducts } from "@/lib/queries/cart";

const idsSchema = z.array(z.string().regex(/^[a-z0-9]{20,32}$/)).min(1).max(100);

/** GET /api/cart/products?ids=a,b → live CartProduct[] for the cart page (DESIGN.md §10.2). */
export async function GET(request: NextRequest) {
  const raw = (request.nextUrl.searchParams.get("ids") ?? "").split(",").filter(Boolean);
  const parsed = idsSchema.safeParse([...new Set(raw)].sort());
  if (!parsed.success) return NextResponse.json({ error: "Invalid ids" }, { status: 400 });
  return NextResponse.json(await getCartProducts(parsed.data), { headers: { "Cache-Control": "private, no-store" } });
}
