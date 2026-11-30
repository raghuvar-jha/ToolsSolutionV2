"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  /** INR, GST inclusive, per unit. */
  price: number;
  imageUrl: string;
  qty: number;
};

/** "Get GST Invoice" details from the cart (DESIGN.md §10.2), carried into checkout. */
export type InvoiceDetails = { enabled: boolean; gstin: string; companyName: string };

type CartState = {
  items: CartItem[];
  invoice: InvoiceDetails;
  setInvoice: (patch: Partial<InvoiceDetails>) => void;
  /** Replaces the items (server cart merge after login). */
  replace: (items: CartItem[]) => void;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
};

/** Guest cart, persisted to localStorage (SPEC §1). Synced to the DB cart after login in Phase 5. */
export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      invoice: { enabled: false, gstin: "", companyName: "" },
      setInvoice: (patch) => set((s) => ({ invoice: { ...s.invoice, ...patch } })),
      replace: (items) => set({ items }),
      add: (item, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.productId === item.productId);
          return {
            items: existing
              ? s.items.map((i) => (i.productId === item.productId ? { ...i, qty: i.qty + qty } : i))
              : [...s.items, { ...item, qty }],
          };
        }),
      setQty: (productId, qty) =>
        set((s) => ({
          items: qty > 0 ? s.items.map((i) => (i.productId === productId ? { ...i, qty } : i)) : s.items.filter((i) => i.productId !== productId),
        })),
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    {
      name: "ts-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ items, invoice }) => ({ items, invoice }),
      skipHydration: true,
    },
  ),
);

/** Total units in the cart (what the header badge shows). */
export const selectCartCount = (s: CartState) => s.items.reduce((n, i) => n + i.qty, 0);
