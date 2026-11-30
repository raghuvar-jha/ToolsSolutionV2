"use client";

import { discountPct, formatINR } from "@/lib/format";

import { useQty } from "./QtyContext";

/**
 * DESIGN.md §9.4 "Buy More & Save More" (22-pdp.png): 125×92 cards, 10 apart, 1px line, radius-md.
 * Qty range 14/500 · price 16/500 + "/pc" · % OFF (vs MRP) 14/500 success. Clicking a card sets the
 * buy box quantity to that tier's minimum; the tier the current quantity falls in is highlighted.
 */
export function BulkTiers({ tiers, mrp, unit }: { tiers: { minQty: number; price: number }[]; mrp: number; unit: string }) {
  const { qty, setQty } = useQty();
  if (tiers.length === 0) return null;
  const per = unit === "Piece" ? "pc" : unit.toLowerCase();

  return (
    <section aria-labelledby="bulk-title" className="mt-6">
      <h2 id="bulk-title" className="text-base leading-6 font-medium text-ink-900">
        Buy More &amp; Save More
      </h2>
      <ul className="mt-2.5 flex flex-wrap gap-2.5">
        {tiers.map((t, i) => {
          const next = tiers[i + 1];
          const range = next ? `${t.minQty} - ${next.minQty - 1}` : `${t.minQty}+`;
          const active = qty >= t.minQty && (!next || qty < next.minQty);
          return (
            <li key={t.minQty}>
              <button
                type="button"
                onClick={() => setQty(t.minQty)}
                aria-pressed={active}
                aria-label={`Qty ${range}: ${formatINR(t.price)} per ${per}, ${discountPct(mrp, t.price)}% off. Set quantity to ${t.minQty}`}
                className={`flex h-[92px] w-[125px] flex-col items-center justify-center gap-1 rounded-md border bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${active ? "border-brand-600 bg-brand-50" : "border-line hover:border-brand-200"}`}
              >
                <span className="text-sm leading-5 font-medium text-ink-700">Qty {range}</span>
                <span className="text-base leading-5 font-medium text-ink-900">
                  {formatINR(t.price)} <span className="text-xs font-normal text-ink-500">/{per}</span>
                </span>
                <span className="text-sm leading-5 font-medium text-success uppercase">{discountPct(mrp, t.price)}% off</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
