"use client";

import { createContext, useContext, useState } from "react";

import { type Tier, unitPriceFor } from "@/lib/pricing";

type QtyState = { qty: number; setQty: (n: number) => void; min: number; max: number; unitPrice: number };

const Ctx = createContext<QtyState | null>(null);

/**
 * PDP quantity shared by the bulk tier cards (clicking one sets the qty) and the buy box stepper.
 * Starts at the MOQ; capped by stock.
 */
export function QtyProvider({ moq, stock, price, tiers, children }: { moq: number; stock: number; price: number; tiers: Tier[]; children: React.ReactNode }) {
  const min = Math.max(1, moq);
  const max = Math.max(min, Math.min(stock, 9999));
  const [qty, set] = useState(min);
  const setQty = (n: number) => set(Math.min(max, Math.max(min, Math.round(n) || min)));
  return <Ctx value={{ qty, setQty, min, max, unitPrice: unitPriceFor(qty, price, tiers) }}>{children}</Ctx>;
}

export function useQty(): QtyState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useQty must be used inside <QtyProvider>");
  return v;
}
