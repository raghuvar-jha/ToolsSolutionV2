"use client";

import { useEffect } from "react";

import { useCartStore } from "@/lib/stores/cart";
import { useLocationStore } from "@/lib/stores/location";

/** Rehydrates persisted zustand stores after mount, so server and first client render match. */
export function StoreHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useLocationStore.persist.rehydrate();
  }, []);
  return null;
}
