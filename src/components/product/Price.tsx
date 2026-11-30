import { discountPct, formatINR } from "@/lib/format";

/** DESIGN.md §5.6: price 18/24 500 ink-700, then MRP 12 ink-500 struck + 6px + "69% OFF" 12/500 success. */
export function Price({ price, mrp }: { price: number; mrp: number }) {
  const off = discountPct(mrp, price);
  return (
    <div>
      <p className="text-lg leading-5 font-medium text-ink-700">{formatINR(price)}</p>
      {off > 0 ? (
        <p className="flex items-center gap-1.5 text-xs leading-4">
          <span className="text-ink-500 line-through">
            <span className="sr-only">MRP </span>
            {formatINR(mrp)}
          </span>
          <span className="font-medium text-success uppercase">{off}% off</span>
        </p>
      ) : (
        <p aria-hidden className="h-4" />
      )}
    </div>
  );
}
