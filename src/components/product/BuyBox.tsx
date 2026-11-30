"use client";

import { MapPin, Minus, Plus, ShoppingCart, Truck, Zap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";

import { discountPct, formatINR } from "@/lib/format";
import { gstSplit } from "@/lib/gst";
import { useCartStore } from "@/lib/stores/cart";
import { useLocationStore } from "@/lib/stores/location";

import { useQty } from "./QtyContext";

type Props = {
  product: { id: string; slug: string; name: string; price: number; mrp: number; gstRate: number; stock: number; moq: number; unit: string; is24hr: boolean; imageUrl: string };
};

/**
 * DESIGN.md §9.5 (22-pdp.png, right column): 280px white card, padding 15. Price for the chosen qty
 * (bulk tier aware) with the GST split and MRP · "Update Qty" stepper (MOQ to stock) · ADD TO CART
 * (outlined) / BUY NOW (filled), 50 tall · Delivery Details pincode check underneath.
 */
export function BuyBox({ product }: Props) {
  const { qty, setQty, min, max, unitPrice } = useQty();
  const add = useCartStore((s) => s.add);
  const inCart = useCartStore((s) => s.items.some((i) => i.productId === product.id));
  const router = useRouter();
  const [draft, setDraft] = useState(String(qty));
  const qtyId = useId();
  const outOfStock = product.stock <= 0;
  const { base, gst } = gstSplit(unitPrice, product.gstRate);
  const off = discountPct(product.mrp, unitPrice);
  const per = product.unit === "Piece" ? "pc" : product.unit.toLowerCase();

  // Tier clicks change qty from outside; keep the input in step (state adjusted during render, not in an effect).
  const [seenQty, setSeenQty] = useState(qty);
  if (qty !== seenQty) {
    setSeenQty(qty);
    setDraft(String(qty));
  }

  const item = { productId: product.id, slug: product.slug, name: product.name, price: product.price, imageUrl: product.imageUrl };
  const step = "flex size-[30px] items-center justify-center rounded-sm border border-brand-200 bg-brand-50 text-ink-900 hover:bg-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-40";

  return (
    <div className="flex flex-col gap-[15px]">
      <div className="rounded-md bg-white p-[15px]">
        <p className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-[28px] leading-9 font-medium text-ink-900">{formatINR(unitPrice)}</span>
          <span className="text-sm text-ink-500">(Incl. of all taxes)</span>
        </p>
        <p className="mt-1 text-sm leading-5 text-ink-500">
          {formatINR(base)} + {formatINR(gst)} GST{product.unit !== "Piece" && ` · per ${product.unit}`}
        </p>
        {off > 0 && (
          <p className="text-sm leading-5">
            <span className="text-ink-500">
              MRP <span className="line-through">{formatINR(product.mrp)}</span>
            </span>{" "}
            <span className="font-medium text-success uppercase">{off}% off</span>
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <label htmlFor={qtyId} className="text-base leading-6 font-medium text-ink-900">
            Update Qty
          </label>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => setQty(qty - 1)} disabled={outOfStock || qty <= min} aria-label="Decrease quantity" className={step}>
              <Minus aria-hidden size={14} />
            </button>
            <input
              id={qtyId}
              inputMode="numeric"
              value={draft}
              disabled={outOfStock}
              onChange={(e) => setDraft(e.target.value.replace(/\D/g, "").slice(0, 4))}
              onBlur={() => setQty(Number(draft))}
              onKeyDown={(e) => e.key === "Enter" && setQty(Number(draft))}
              aria-describedby={`${qtyId}-hint`}
              className="h-[30px] w-[60px] rounded-sm border border-ink-700 text-center text-sm font-medium text-ink-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            />
            <button type="button" onClick={() => setQty(qty + 1)} disabled={outOfStock || qty >= max} aria-label="Increase quantity" className={step}>
              <Plus aria-hidden size={14} />
            </button>
          </div>
        </div>
        <p id={`${qtyId}-hint`} className="mt-1.5 text-xs leading-4 text-ink-500">
          {outOfStock
            ? "Currently out of stock"
            : [min > 1 && `Minimum order ${min} ${per}`, qty >= max && `Only ${max} in stock`, qty > 1 && `Total ${formatINR(unitPrice * qty)}`]
                .filter(Boolean)
                .join(" · ") || `${product.stock} in stock`}
        </p>

        <div className="mt-4 flex flex-col gap-[15px]">
          {inCart ? (
            <Link
              href="/cart"
              className="flex h-[50px] items-center justify-center gap-2 rounded-md border border-brand-600 bg-white text-[15px] font-bold text-brand-600 uppercase hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <ShoppingCart aria-hidden size={18} />
              Go to cart
            </Link>
          ) : (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => add(item, qty)}
              className="flex h-[50px] items-center justify-center gap-2 rounded-md border border-brand-600 bg-white text-[15px] font-bold text-brand-600 uppercase hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 disabled:opacity-50"
            >
              <ShoppingCart aria-hidden size={18} />
              Add to cart
            </button>
          )}
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => {
              if (!inCart) add(item, qty);
              router.push("/cart");
            }}
            className="h-[50px] rounded-md bg-brand-600 text-[15px] font-bold text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-50"
          >
            Buy now
          </button>
        </div>
      </div>

      <PincodeCheck is24hr={product.is24hr} />
    </div>
  );
}

/**
 * Delivery Details: a pincode field (zod-validated, loaded on demand like the header picker) that
 * writes the shared location store, so the header updates too. Served PIN prefixes (lib/pincode.ts)
 * get the 24-hour line on is24hr products.
 */
function PincodeCheck({ is24hr }: { is24hr: boolean }) {
  const pincode = useLocationStore((s) => s.pincode);
  const city = useLocationStore((s) => s.city);
  const setPincode = useLocationStore((s) => s.setPincode);
  // null = not edited, so the field shows the saved pincode (which arrives after store rehydration).
  const [edit, setEdit] = useState<string | null>(null);
  const value = edit ?? pincode ?? "";
  const [error, setError] = useState<string | null>(null);
  const id = useId();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { pincodeSchema } = await import("@/lib/pincode-schema");
    const parsed = pincodeSchema.safeParse(value);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Enter a valid 6-digit pincode");
      return;
    }
    setError(null);
    setEdit(null);
    setPincode(parsed.data);
  };

  return (
    <section aria-labelledby={`${id}-title`} className="rounded-md bg-linear-to-b from-brand-50 to-white p-[15px]">
      <h2 id={`${id}-title`} className="text-base leading-6 font-medium text-ink-900">
        Delivery Details
      </h2>
      <form onSubmit={submit} noValidate className="mt-2.5 flex h-10 items-center rounded-md border border-line bg-white focus-within:ring-2 focus-within:ring-brand-500">
        <MapPin aria-hidden size={16} className="ml-3 shrink-0 text-brand-600" />
        <label htmlFor={id} className="sr-only">
          Delivery pincode
        </label>
        <input
          id={id}
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={6}
          value={value}
          onChange={(e) => setEdit(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter pincode"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent px-2 text-sm text-ink-700 placeholder:text-ink-500 focus:outline-none"
        />
        <button type="submit" className="h-full shrink-0 border-l border-line px-3 text-[13px] font-bold text-brand-600 uppercase hover:bg-brand-50 focus:outline-none">
          Check
        </button>
      </form>
      <div aria-live="polite" className="mt-2 text-xs leading-4">
        {error ? (
          <p id={`${id}-error`} className="text-ink-900">
            {error}
          </p>
        ) : pincode ? (
          <ul className="flex flex-col gap-2 text-ink-700">
            <li>
              Delivering to <span className="font-medium">{pincode}</span>
              {city && ` (${city})`}
            </li>
            {is24hr && city ? (
              <li className="flex items-center gap-1.5 font-medium text-success">
                <Zap aria-hidden size={14} />
                24-hour delivery available
              </li>
            ) : (
              <li className="flex items-center gap-1.5">
                <Truck aria-hidden size={14} className="text-brand-600" />
                Ships from Noida with pan-India delivery
              </li>
            )}
          </ul>
        ) : (
          <p className="text-ink-500">Check serviceability at your location</p>
        )}
      </div>
    </section>
  );
}
