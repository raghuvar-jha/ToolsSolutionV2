"use client";

import { ShoppingCart, Truck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useState } from "react";

import { ProductImage } from "@/components/product/ProductImage";
import { formatINR } from "@/lib/format";
import { stateForPincode, supplyTypeFor } from "@/lib/gst-state";
import { rupees } from "@/lib/pricing";
import { useCartStore } from "@/lib/stores/cart";
import { useLocationStore } from "@/lib/stores/location";

import { DeliveryPincode } from "./DeliveryPincode";
import { InvoiceFields, invoiceError } from "./InvoiceFields";
import { PaymentSummary } from "./PaymentSummary";
import { QtyStepper } from "./QtyStepper";
import { useCartLines } from "./use-cart-lines";

/**
 * DESIGN.md §10.2 (30-cart.png). Left (flex-1): Delivery pincode · Get GST Invoice · "n items in your
 * cart" · item rows · proceed bar. Right (408, sticky): Payment Summary. GST is estimated from the
 * delivery pincode's state and fixed at checkout from the address.
 */
export function CartView() {
  const pincode = useLocationStore((s) => s.pincode);
  const supply = supplyTypeFor(pincode ? stateForPincode(pincode) : null);
  const { loading, failed, lines, totals, blocked } = useCartLines(supply);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const invoice = useCartStore((s) => s.invoice);
  const { status } = useSession();
  const router = useRouter();
  const [tried, setTried] = useState(false);

  if (!loading && lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-[1440px] flex-col items-center px-4 py-20 text-center">
        <ShoppingCart aria-hidden size={72} strokeWidth={1.2} className="text-line-strong" />
        <h1 className="mt-6 text-lg leading-6 font-medium text-ink-900">Your cart is currently empty!</h1>
        <p className="mt-2 text-sm text-ink-500">Add your favourite products to the cart and buy them in one go.</p>
        <Link href="/" className="mt-6 inline-flex h-10 items-center rounded-sm bg-brand-600 px-6 text-sm font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1">
          Continue shopping
        </Link>
      </div>
    );
  }

  const invErr = invoiceError(invoice);
  const proceed = () => {
    setTried(true);
    if (blocked || invErr) return;
    router.push(status === "authenticated" ? "/checkout" : "/login?callbackUrl=%2Fcheckout");
  };

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-[15px] lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <h1 className="sr-only">Cart</h1>
        <DeliveryPincode />
        <InvoiceFields gstPaise={totals.gst} showErrors={tried} />

        <h2 className="text-sm leading-5 font-medium text-ink-900">
          {totals.units || lines.reduce((n, l) => n + l.item.qty, 0)} {lines.length === 1 ? "item" : "items"} in your cart
        </h2>
        <div className="overflow-hidden rounded-md border border-line bg-white">
          {failed && (
            <p role="alert" className="border-b border-line bg-brand-50 px-5 py-3 text-sm text-ink-900">
              We couldn&apos;t load the latest prices. Check your connection and refresh the page.
            </p>
          )}
          <ul>
            {lines.map(({ item, product, unitPrice, issue }, i) => {
              const t = product ? totals.lines[lines.slice(0, i).filter((l) => l.product).length] : undefined;
              const per = product && product.unit !== "Piece" ? product.unit.toLowerCase() : "pc";
              return (
                <li key={item.productId} className="flex flex-wrap gap-x-5 gap-y-3 border-b border-line p-5 last:border-b-0 sm:flex-nowrap">
                  <Link href={`/p/${item.slug}`} className="relative size-[70px] shrink-0 overflow-hidden rounded-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    <ProductImage src={product?.imageUrl ?? (item.imageUrl || null)} alt={item.name} sizes="70px" />
                  </Link>
                  <div className="min-w-0 flex-1 basis-[calc(100%-90px)] sm:basis-auto">
                    <Link href={`/p/${item.slug}`} className="line-clamp-2 text-base leading-[22px] text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                      {product?.name ?? item.name}
                    </Link>
                    {product && (
                      <p className="mt-2 text-xs leading-4">
                        {product.mrp > unitPrice && <span className="mr-1.5 text-ink-400 line-through">{formatINR(product.mrp)}</span>}
                        <span className="font-medium text-ink-900">
                          {formatINR(unitPrice)} / {per}
                        </span>
                        {unitPrice < product.price && <span className="ml-1.5 font-medium text-success">Bulk price applied</span>}
                      </p>
                    )}
                    {issue && <p className="mt-1.5 text-xs leading-4 font-medium text-ink-900">{issue}</p>}
                  </div>
                  <div className="flex items-start">
                    <QtyStepper
                      qty={item.qty}
                      min={product?.moq ?? 1}
                      max={product ? Math.max(product.moq, Math.min(product.stock, 9999)) : 9999}
                      name={item.name}
                      onChange={(n) => setQty(item.productId, n)}
                      onRemove={() => remove(item.productId)}
                    />
                  </div>
                  <div className="ml-auto w-[150px] text-right">
                    {t ? (
                      <>
                        <p className="text-lg leading-6 font-medium text-ink-900">{formatINR(rupees(t.taxable))}</p>
                        <p className="text-xs leading-4 text-ink-500">+ {formatINR(rupees(t.gst))} GST</p>
                        <p className="mt-2 flex items-center justify-end gap-1.5 text-xs text-success">
                          Free Shipping <Truck aria-hidden size={14} />
                        </p>
                      </>
                    ) : (
                      loading && <div className="ml-auto h-6 w-24 animate-pulse rounded-xs bg-surface-muted" />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-line p-[5px]">
            {tried && (blocked || invErr) && !loading && (
              <p role="alert" className="mr-auto px-3 text-xs text-ink-900">
                {invErr ? "Fix the GST invoice details above to continue." : "Fix the items marked above to continue."}
              </p>
            )}
            <button
              type="button"
              onClick={proceed}
              disabled={loading}
              className="h-[60px] w-full rounded-sm bg-brand-600 px-6 text-[15px] font-bold text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 disabled:opacity-60 sm:w-[230px]"
            >
              {status === "authenticated" ? "Proceed to checkout" : "Sign in to proceed"}
            </button>
          </div>
        </div>
      </div>

      <div className="w-full lg:sticky lg:top-[75px] lg:w-[408px] lg:shrink-0">
        <PaymentSummary t={totals} />
      </div>
    </div>
  );
}
