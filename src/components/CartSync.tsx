"use client";

import { useSession } from "next-auth/react";
import { useEffect, useRef } from "react";

import { useCartHydrated } from "@/components/checkout/use-cart-lines";
import { getServerCart, saveServerCart } from "@/lib/actions/cart";
import { useCartStore } from "@/lib/stores/cart";

/**
 * Keeps the signed-in user's DB cart (SPEC §1) in step with the browser cart: on sign-in the two are
 * merged (larger quantity wins), then every change is written back after a 600ms pause.
 */
export function CartSync() {
  const { status, data } = useSession();
  const hydrated = useCartHydrated();
  const mergedFor = useRef<string | null>(null);
  const userId = data?.user?.id ?? null;

  useEffect(() => {
    if (status !== "authenticated" || !userId || !hydrated || mergedFor.current === userId) return;
    mergedFor.current = userId;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let unsub = () => {};
    let cancelled = false;

    void getServerCart().then((server) => {
      if (cancelled) return;
      const local = useCartStore.getState().items;
      const byId = new Map(local.map((i) => [i.productId, i]));
      for (const s of server) {
        const l = byId.get(s.productId);
        byId.set(s.productId, l ? { ...l, qty: Math.max(l.qty, s.qty) } : s);
      }
      const merged = [...byId.values()];
      useCartStore.getState().replace(merged);
      void saveServerCart(merged.map(({ productId, qty }) => ({ productId, qty })));
      unsub = useCartStore.subscribe((state, prev) => {
        if (state.items === prev.items) return;
        clearTimeout(timer);
        timer = setTimeout(() => void saveServerCart(state.items.map(({ productId, qty }) => ({ productId, qty }))), 600);
      });
    });

    return () => {
      cancelled = true;
      clearTimeout(timer);
      unsub();
      mergedFor.current = null;
    };
  }, [status, userId, hydrated]);

  return null;
}
