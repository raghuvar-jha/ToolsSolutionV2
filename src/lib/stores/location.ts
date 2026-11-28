"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { cityForPincode } from "@/lib/pincode";

type LocationState = {
  pincode: string | null;
  city: string | null;
  setPincode: (pincode: string) => void;
  clear: () => void;
};

/**
 * Delivery location, persisted to localStorage. skipHydration keeps the first client render
 * identical to the server render; <StoreHydrator /> rehydrates after mount.
 */
export const useLocationStore = create<LocationState>()(
  persist(
    (set) => ({
      pincode: null,
      city: null,
      setPincode: (pincode) => set({ pincode, city: cityForPincode(pincode) }),
      clear: () => set({ pincode: null, city: null }),
    }),
    {
      name: "ts-location",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ pincode, city }) => ({ pincode, city }),
      skipHydration: true,
    },
  ),
);
