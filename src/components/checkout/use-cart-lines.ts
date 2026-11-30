"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { computeTotals, type SupplyType, unitPriceFor } from "@/lib/pricing";
import type { CartProduct } from "@/lib/queries/cart";
import { type CartItem, useCartStore } from "@/lib/stores/cart";

/** True once the persisted cart has been read from localStorage (StoreHydrator), so "empty" is real. */
export function useCartHydrated(): boolean {
  return useSyncExternalStore(
    (cb) => useCartStore.persist.onFinishHydration(cb),
    () => useCartStore.persist.hasHydrated(),
    () => false,
  );
}

export type CartLine = {
  item: CartItem;
  /** null while loading or when the product no longer exists. */
  product: CartProduct | null;
  unitPrice: number;
  issue: string | null;
};

/**
 * Cart lines priced from live product data (/api/cart/products): bulk tier per quantity, MOQ and stock
 * checks, and totals for the given place of supply. The browser's stored price is only a fallback
 * label while loading.
 */
export function useCartLines(supply: SupplyType | null) {
  const hydrated = useCartHydrated();
  const items = useCartStore((s) => s.items);
  const key = items.map((i) => i.productId).sort().join(",");
  // The last response and the id set it was for; older data keeps prices on screen while a refetch runs.
  const [fetched, setFetched] = useState<{ key: string; map: Map<string, CartProduct> } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!hydrated || !key) return;
    const ctrl = new AbortController();
    fetch(`/api/cart/products?ids=${key}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? (r.json() as Promise<CartProduct[]>) : Promise.reject(new Error(String(r.status)))))
      .then((rows) => {
        setFailed(false);
        setFetched({ key, map: new Map(rows.map((p) => [p.id, p])) });
      })
      .catch((e: unknown) => {
        if ((e as Error).name !== "AbortError") setFailed(true);
      });
    return () => ctrl.abort();
  }, [hydrated, key]);

  return useMemo(() => {
    const loading = !hydrated || (key !== "" && fetched?.key !== key && !failed);
    const products = fetched?.map;
    const lines: CartLine[] = items.map((item) => {
      const product = products?.get(item.productId) ?? null;
      if (!product) return { item, product: null, unitPrice: item.price, issue: loading ? null : "This product is no longer available" };
      const unitPrice = unitPriceFor(item.qty, product.price, product.tiers);
      const issue =
        product.stock <= 0
          ? "Out of stock"
          : item.qty > product.stock
            ? `Only ${product.stock} in stock`
            : item.qty < product.moq
              ? `Minimum order is ${product.moq}`
              : null;
      return { item, product, unitPrice, issue };
    });
    const priced = lines.filter((l) => l.product);
    const totals = computeTotals(
      priced.map((l) => ({ qty: l.item.qty, unitPrice: l.unitPrice, mrp: l.product!.mrp, gstRate: l.product!.gstRate })),
      supply,
    );
    return { loading, failed, lines, totals, blocked: loading || failed || lines.some((l) => l.issue) || items.length === 0 };
  }, [hydrated, key, fetched, items, supply, failed]);
}
