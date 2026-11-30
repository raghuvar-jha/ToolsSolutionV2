import "server-only";

import type { OrderStatus } from "@prisma/client";

import { prisma } from "@/lib/prisma";

/** Per-user data: never cached across users (no "use cache"); callers sit inside <Suspense>. */

export type SavedAddress = {
  id: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
};

const addressSelect = { id: true, fullName: true, phone: true, line1: true, line2: true, landmark: true, city: true, state: true, pincode: true, isDefault: true } as const;

export function getAddresses(userId: string): Promise<SavedAddress[]> {
  return prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }], select: addressSelect });
}

export function getProfile(userId: string) {
  return prisma.user.findUnique({ where: { id: userId }, select: { phone: true, name: true, gstin: true, companyName: true } });
}

export const orderDetailSelect = {
  number: true,
  status: true,
  paymentMethod: true,
  paymentStatus: true,
  shipName: true,
  shipPhone: true,
  shipLine1: true,
  shipLine2: true,
  shipLandmark: true,
  shipCity: true,
  shipState: true,
  shipPincode: true,
  gstin: true,
  companyName: true,
  supplyType: true,
  itemsMrp: true,
  discount: true,
  subtotal: true,
  taxable: true,
  cgst: true,
  sgst: true,
  igst: true,
  shipping: true,
  total: true,
  createdAt: true,
  items: { select: { id: true, name: true, slug: true, sku: true, hsnCode: true, unit: true, imageUrl: true, qty: true, unitPrice: true, gstRate: true, lineTotal: true } },
  events: { orderBy: { createdAt: "asc" }, select: { status: true, note: true, createdAt: true } },
} as const;

export function getOrderForUser(number: string, userId: string) {
  return prisma.order.findFirst({ where: { number, userId }, select: orderDetailSelect });
}

export type OrderSummaryRow = { number: string; status: OrderStatus; total: number; createdAt: Date; itemCount: number };

export async function getRecentOrders(userId: string, take = 10): Promise<OrderSummaryRow[]> {
  const rows = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take,
    select: { number: true, status: true, total: true, createdAt: true, _count: { select: { items: true } } },
  });
  return rows.map(({ _count, ...o }) => ({ ...o, itemCount: _count.items }));
}
