"use server";

import type { OrderStatus } from "@prisma/client";

import { normalizeOrderNumber, ORDER_NUMBER } from "@/lib/order-number";
import { maskMobile, normalizeMobile } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

export type TrackedOrder = {
  number: string;
  status: OrderStatus;
  placedAt: string;
  itemCount: number;
  total: number;
  shipTo: string;
  events: { status: OrderStatus; createdAt: string }[];
};

export type TrackState = { ok: true; order: TrackedOrder } | { ok: false; error: string } | null;

/**
 * Public order lookup (SPEC §2 /track-order): order number + the mobile on the order (delivery or
 * account). A miss gives one generic message, so the form can't be used to probe order numbers.
 */
export async function trackOrderAction(_prev: TrackState, form: FormData): Promise<TrackState> {
  const number = normalizeOrderNumber(String(form.get("order") ?? ""));
  const phone = normalizeMobile(String(form.get("phone") ?? ""));
  if (!ORDER_NUMBER.test(number)) return { ok: false, error: "Enter the order number from your confirmation, e.g. TS-261130-K7QXM" };
  if (!phone) return { ok: false, error: "Enter the 10-digit mobile number used for the order" };

  const o = await prisma.order.findFirst({
    where: { number, OR: [{ shipPhone: phone }, { user: { phone } }] },
    select: {
      number: true,
      status: true,
      createdAt: true,
      total: true,
      shipCity: true,
      shipPincode: true,
      shipPhone: true,
      _count: { select: { items: true } },
      events: { orderBy: { createdAt: "asc" }, select: { status: true, createdAt: true } },
    },
  });
  if (!o) return { ok: false, error: "We couldn't find an order with those details. Check the order number and mobile number." };

  return {
    ok: true,
    order: {
      number: o.number,
      status: o.status,
      placedAt: o.createdAt.toISOString(),
      itemCount: o._count.items,
      total: o.total,
      shipTo: `${o.shipCity} ${o.shipPincode} · ${maskMobile(o.shipPhone)}`,
      events: o.events.map((e) => ({ status: e.status, createdAt: e.createdAt.toISOString() })),
    },
  };
}
