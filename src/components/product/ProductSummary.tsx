import { Star } from "lucide-react";
import Link from "next/link";

import { discountPct, formatINR } from "@/lib/format";
import { gstSplit } from "@/lib/gst";
import type { ProductDetail } from "@/lib/queries/catalog";

/**
 * DESIGN.md §9.3 (22-pdp.png, centre column top): H1 24/30 500 ink-900 · brand link + SKU 12 ink-500 ·
 * 24px rating badge + "(n Reviews)" link to #reviews · price 28/36 500 + "(Inclusive of all taxes)",
 * the GST split, and MRP struck + % OFF in success.
 */
export function ProductSummary({ p }: { p: ProductDetail }) {
  const off = discountPct(p.mrp, p.price);
  const { base, gst } = gstSplit(p.price, p.gstRate);
  return (
    <div>
      <h1 className="text-2xl leading-[30px] font-medium text-ink-900">{p.name}</h1>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs leading-4 text-ink-500">
        <span>
          Brand:{" "}
          <Link href={`/brands/${p.brand.slug}`} className="font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            {p.brand.name}
          </Link>
        </span>
        <span>
          SKU: <span className="text-ink-700">{p.sku}</span>
        </span>
      </p>
      {p.ratingCount > 0 && (
        <p className="mt-3 flex items-center gap-1.5">
          <span className="inline-flex h-6 items-center gap-1 rounded-xs bg-success px-2 text-[13px] font-medium text-white">
            {p.ratingAvg.toFixed(1)}
            <Star aria-hidden size={11} className="fill-white" strokeWidth={0} />
            <span className="sr-only"> out of 5 stars</span>
          </span>
          <a href="#reviews" className="text-xs text-ink-500 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
            ({p.ratingCount} {p.ratingCount === 1 ? "Review" : "Reviews"})
          </a>
        </p>
      )}

      <div className="mt-5">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[28px] leading-9 font-medium text-ink-900">{formatINR(p.price)}</span>
          <span className="text-sm text-ink-500">(Inclusive of all taxes)</span>
        </p>
        <p className="mt-1 text-sm leading-5 text-ink-500">
          {formatINR(base)} + {formatINR(gst)} GST ({p.gstRate}%){p.unit !== "Piece" && ` · per ${p.unit}`}
        </p>
        {off > 0 && (
          <p className="text-sm leading-5">
            <span className="text-ink-500">
              MRP <span className="line-through">{formatINR(p.mrp)}</span>
            </span>{" "}
            <span className="font-medium text-success uppercase">{off}% off</span>
          </p>
        )}
      </div>
    </div>
  );
}
