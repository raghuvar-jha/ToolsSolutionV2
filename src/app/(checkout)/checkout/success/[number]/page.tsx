import { CircleCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { OrderTimeline } from "@/components/checkout/OrderTimeline";
import { PaymentSummary } from "@/components/checkout/PaymentSummary";
import { formatINR } from "@/lib/format";
import { rupees } from "@/lib/pricing";
import { getOrderForUser } from "@/lib/queries/account";

export const metadata: Metadata = { title: "Order placed – Tools Solutions", robots: { index: false } };

/** DESIGN.md §10.4: order confirmation, visible only to the order's owner. */
export default function OrderSuccessPage(props: PageProps<"/checkout/success/[number]">) {
  return (
    <main data-section="order-success">
      <Suspense fallback={<div aria-busy className="mx-auto h-[70vh] max-w-[1440px] px-4 py-[15px]" />}>
        <OrderSuccess params={props.params} />
      </Suspense>
    </main>
  );
}

async function OrderSuccess({ params }: Pick<PageProps<"/checkout/success/[number]">, "params">) {
  const { number } = await params;
  const session = await auth();
  if (!session?.user) redirect(`/login?callbackUrl=${encodeURIComponent(`/checkout/success/${number}`)}`);
  const o = await getOrderForUser(number, session.user.id);
  if (!o) notFound();

  const card = "rounded-md border border-line bg-white p-[15px] sm:p-5";
  const units = o.items.reduce((n, i) => n + i.qty, 0);
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-[15px] lg:flex-row lg:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <section className={`${card} flex flex-col items-center py-10 text-center`}>
          <CircleCheck aria-hidden size={56} className="text-success" />
          <h1 className="mt-4 text-[22px] leading-7 font-medium text-ink-900">Order placed successfully!</h1>
          <p className="mt-2 text-sm text-ink-700">
            Order number <b className="font-medium text-ink-900">{o.number}</b>
          </p>
          <p className="mt-1 text-xs text-ink-500">
            {o.paymentMethod === "COD" ? `Pay ${formatINR(rupees(o.total))} on delivery.` : "Payment recorded (test mode: nothing was charged)."} Keep your order number to track it.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href={`/track-order?order=${o.number}`} className="inline-flex h-10 items-center rounded-sm bg-brand-600 px-6 text-sm font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1">
              Track order
            </Link>
            <Link href="/" className="inline-flex h-10 items-center rounded-sm border border-brand-600 px-6 text-sm font-medium text-brand-600 uppercase hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              Continue shopping
            </Link>
          </div>
        </section>

        <section aria-label="Order status" className={card}>
          <OrderTimeline status={o.status} events={o.events} />
        </section>

        <div className="grid gap-4 md:grid-cols-2">
          <section aria-labelledby="ship-h" className={card}>
            <h2 id="ship-h" className="text-xs font-medium text-ink-500 uppercase">
              Delivery address
            </h2>
            <p className="mt-2 text-sm leading-5 text-ink-700">
              <b className="font-medium text-ink-900">{o.shipName}</b>
              <br />
              {o.shipLine1}
              {o.shipLine2 && `, ${o.shipLine2}`}
              {o.shipLandmark && `, near ${o.shipLandmark}`}
              <br />
              {o.shipCity}, {o.shipState} – {o.shipPincode}
              <br />
              Mobile: {o.shipPhone}
            </p>
          </section>
          <section aria-labelledby="inv-h" className={card}>
            <h2 id="inv-h" className="text-xs font-medium text-ink-500 uppercase">
              Payment &amp; invoice
            </h2>
            <p className="mt-2 text-sm leading-6 text-ink-700">
              {o.paymentMethod === "COD" ? "Cash on delivery" : "Online (test mode)"} · {o.paymentStatus === "PAID" ? "Paid" : "To be paid"}
              <br />
              {o.supplyType === "INTRA" ? "Intra-state supply: CGST + SGST" : "Inter-state supply: IGST"} (place of supply: {o.shipState})
              <br />
              {o.gstin ? (
                <>
                  GST invoice for <b className="font-medium text-ink-900">{o.companyName}</b>, GSTIN {o.gstin}
                </>
              ) : (
                "Invoice without GSTIN"
              )}
            </p>
          </section>
        </div>

        <section aria-labelledby="items-h" className={card}>
          <h2 id="items-h" className="text-base leading-6 font-medium text-ink-900">
            Items ({o.items.length})
          </h2>
          <ul className="mt-2 divide-y divide-line">
            {o.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
                <span className="min-w-0">
                  <Link href={`/p/${i.slug}`} className="line-clamp-2 text-ink-700 hover:text-brand-600">
                    {i.name}
                  </Link>
                  <span className="text-xs text-ink-500">
                    SKU {i.sku} · HSN {i.hsnCode} · GST {i.gstRate}% · Qty {i.qty} × {formatINR(rupees(i.unitPrice))}
                  </span>
                </span>
                <span className="shrink-0 font-medium text-ink-900">{formatINR(rupees(i.lineTotal))}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="w-full lg:w-[408px] lg:shrink-0">
        <PaymentSummary
          title="Order Summary"
          t={{
            units,
            itemsMrp: o.itemsMrp,
            discount: o.discount,
            taxable: o.taxable,
            gst: o.cgst + o.sgst + o.igst,
            cgst: o.cgst,
            sgst: o.sgst,
            igst: o.igst,
            shipping: o.shipping,
            total: o.total,
            supply: o.supplyType,
          }}
        />
      </div>
    </div>
  );
}
