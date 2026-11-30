"use server";

import { randomInt } from "node:crypto";

import { Prisma } from "@prisma/client";
import { revalidateTag } from "next/cache";
import { z } from "zod";

import { auth } from "@/auth";
import { INDIAN_STATES, supplyTypeFor } from "@/lib/gst-state";
import { parseGstin } from "@/lib/gstin";
import { testPaymentsEnabled } from "@/lib/payments";
import { normalizeMobile } from "@/lib/phone";
import { computeTotals, unitPriceFor } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import type { SavedAddress } from "@/lib/queries/account";

// ─── address ─────────────────────────────────────────────────────────────────

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s || null);

const addressSchema = z.object({
  fullName: z.string().trim().min(2, "Enter the receiver's name").max(60),
  phone: z.string().transform((s, ctx) => normalizeMobile(s) ?? (ctx.addIssue({ code: "custom", message: "Enter a valid 10-digit mobile number" }), z.NEVER)),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode"),
  line1: z.string().trim().min(5, "Enter the flat / plot / building and street").max(120),
  line2: optionalText(120),
  landmark: optionalText(80),
  city: z.string().trim().min(2, "Enter the city").max(60),
  state: z.enum(INDIAN_STATES as [string, ...string[]], { error: "Select the state" }),
  makeDefault: z.boolean().default(false),
});

export type AddressInput = z.input<typeof addressSchema>;
export type SaveAddressResult = { ok: true; address: SavedAddress } | { ok: false; fieldErrors: Partial<Record<keyof AddressInput, string>>; error?: string };

export async function saveAddressAction(input: AddressInput): Promise<SaveAddressResult> {
  const session = await auth();
  if (!session?.user) return { ok: false, fieldErrors: {}, error: "Please log in again" };
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const k = String(issue.path[0]);
      fieldErrors[k] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }
  const { makeDefault, ...data } = parsed.data;
  const userId = session.user.id;
  const count = await prisma.address.count({ where: { userId } });
  if (count >= 20) return { ok: false, fieldErrors: {}, error: "You can save up to 20 addresses" };
  const isDefault = makeDefault || count === 0;

  const address = await prisma.$transaction(async (tx) => {
    if (isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    return tx.address.create({
      data: { ...data, userId, isDefault },
      select: { id: true, fullName: true, phone: true, line1: true, line2: true, landmark: true, city: true, state: true, pincode: true, isDefault: true },
    });
  });
  return { ok: true, address };
}

// ─── order ───────────────────────────────────────────────────────────────────

const orderSchema = z.object({
  addressId: z.string().min(1),
  paymentMethod: z.enum(["COD", "ONLINE_TEST"]),
  items: z.array(z.object({ productId: z.string().min(1).max(40), qty: z.number().int().min(1).max(9999) })).min(1, "Your cart is empty").max(100),
  invoice: z.object({ gstin: z.string().max(20), companyName: z.string().trim().min(2, "Enter the business name on the GST invoice").max(120) }).nullable(),
});

export type PlaceOrderInput = z.input<typeof orderSchema>;
export type PlaceOrderResult = { ok: true; number: string } | { ok: false; error: string };

class CheckoutError extends Error {}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** TS-YYMMDD-XXXXX (IST date + 5 unambiguous characters). */
function orderNumber(now = new Date()): string {
  const ist = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", year: "2-digit", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (t: string) => ist.find((p) => p.type === t)?.value ?? "00";
  const suffix = Array.from({ length: 5 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `TS-${part("year")}${part("month")}${part("day")}-${suffix}`;
}

/**
 * Places an order (DESIGN.md §10.3). Everything is re-priced from the DB: bulk tier per quantity, MOQ
 * and stock are checked, GST is split by the delivery address state (UP → CGST + SGST, else IGST), stock
 * is decremented only if still available, and the server cart is cleared. The payment step is a stub:
 * COD stays PENDING; "ONLINE_TEST" is recorded as PAID with a note that no money moved.
 */
export async function placeOrderAction(input: PlaceOrderInput): Promise<PlaceOrderResult> {
  const session = await auth();
  if (!session?.user) return { ok: false, error: "Your session has expired. Please log in again." };
  const userId = session.user.id;

  const parsed = orderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid order" };
  const { addressId, paymentMethod, items, invoice } = parsed.data;
  if (paymentMethod === "ONLINE_TEST" && !testPaymentsEnabled()) return { ok: false, error: "Online payment isn't available yet. Please choose cash on delivery." };

  let gstin: string | null = null;
  if (invoice) {
    const g = parseGstin(invoice.gstin);
    if (!g.ok) return { ok: false, error: g.error };
    gstin = g.gstin;
  }

  const address = await prisma.address.findFirst({ where: { id: addressId, userId } });
  if (!address) return { ok: false, error: "Choose a delivery address" };

  const qtyById = new Map<string, number>();
  for (const i of items) qtyById.set(i.productId, (qtyById.get(i.productId) ?? 0) + i.qty);
  const products = await prisma.product.findMany({
    where: { id: { in: [...qtyById.keys()] } },
    select: {
      id: true,
      slug: true,
      name: true,
      sku: true,
      hsnCode: true,
      unit: true,
      price: true,
      mrp: true,
      gstRate: true,
      stock: true,
      moq: true,
      images: { orderBy: { position: "asc" }, take: 1, select: { url: true } },
      priceTiers: { orderBy: { minQty: "asc" }, select: { minQty: true, price: true } },
    },
  });
  if (products.length !== qtyById.size) return { ok: false, error: "Some items in your cart are no longer available. Please review your cart." };

  for (const p of products) {
    const qty = qtyById.get(p.id) ?? 0;
    if (qty < p.moq) return { ok: false, error: `${p.name}: minimum order is ${p.moq}` };
    if (qty > p.stock) return { ok: false, error: `${p.name}: only ${p.stock} in stock` };
  }

  const supply = supplyTypeFor(address.state) ?? "INTER";
  const lines = products.map((p) => {
    const qty = qtyById.get(p.id) ?? 0;
    return { p, qty, unitPrice: unitPriceFor(qty, p.price, p.priceTiers) };
  });
  const totals = computeTotals(
    lines.map((l) => ({ qty: l.qty, unitPrice: l.unitPrice, mrp: l.p.mrp, gstRate: l.p.gstRate })),
    supply,
  );

  for (let attempt = 0; attempt < 3; attempt++) {
    const number = orderNumber();
    try {
      await prisma.$transaction(async (tx) => {
        for (const l of lines) {
          const { count } = await tx.product.updateMany({ where: { id: l.p.id, stock: { gte: l.qty } }, data: { stock: { decrement: l.qty } } });
          if (count !== 1) throw new CheckoutError(`${l.p.name} just went out of stock. Please review your cart.`);
        }
        const paid = paymentMethod === "ONLINE_TEST";
        await tx.order.create({
          data: {
            number,
            userId,
            paymentMethod,
            paymentStatus: paid ? "PAID" : "PENDING",
            shipName: address.fullName,
            shipPhone: address.phone,
            shipLine1: address.line1,
            shipLine2: address.line2,
            shipLandmark: address.landmark,
            shipCity: address.city,
            shipState: address.state,
            shipPincode: address.pincode,
            gstin,
            companyName: invoice?.companyName ?? null,
            supplyType: supply,
            itemsMrp: totals.itemsMrp,
            discount: totals.discount,
            subtotal: totals.subtotal,
            taxable: totals.taxable,
            cgst: totals.cgst,
            sgst: totals.sgst,
            igst: totals.igst,
            shipping: totals.shipping,
            total: totals.total,
            items: {
              create: lines.map((l, i) => {
                const t = totals.lines[i]!;
                return {
                  productId: l.p.id,
                  name: l.p.name,
                  slug: l.p.slug,
                  sku: l.p.sku,
                  hsnCode: l.p.hsnCode,
                  unit: l.p.unit,
                  imageUrl: l.p.images[0]?.url ?? null,
                  qty: l.qty,
                  unitPrice: l.unitPrice * 100,
                  mrp: l.p.mrp * 100,
                  gstRate: l.p.gstRate,
                  taxable: t.taxable,
                  gst: t.gst,
                  lineTotal: t.lineTotal,
                };
              }),
            },
            events: {
              create: [
                { status: "PLACED", note: paid ? "Test payment recorded (payment gateway not connected; no money was charged)" : "Cash on delivery" },
              ],
            },
          },
        });
        if (invoice) await tx.user.update({ where: { id: userId }, data: { gstin, companyName: invoice.companyName } });
        await tx.cartItem.deleteMany({ where: { cart: { userId } } });
      });
      revalidateTag("catalog", "max"); // stock changed
      return { ok: true, number };
    } catch (err) {
      if (err instanceof CheckoutError) return { ok: false, error: err.message };
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") continue; // order number clash: retry
      console.error("placeOrder failed", err);
      return { ok: false, error: "We couldn't place your order. Please try again." };
    }
  }
  return { ok: false, error: "We couldn't place your order. Please try again." };
}
