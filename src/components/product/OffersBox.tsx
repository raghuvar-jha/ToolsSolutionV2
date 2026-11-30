import { FileText, ReceiptIndianRupee, ShieldCheck, Tags } from "lucide-react";
import Link from "next/link";

import { formatINR } from "@/lib/format";
import { gstSplit } from "@/lib/gst";
import type { ProductDetail } from "@/lib/queries/catalog";

/**
 * DESIGN.md §9.4 offers box (Moglix's coupon strip, 22-pdp.png). Every line is derived from the
 * product itself, so nothing promises a coupon or policy that doesn't exist: the deepest bulk tier,
 * the GST input credit, the warranty, and the RFQ route for larger orders.
 */
export function OffersBox({ p }: { p: ProductDetail }) {
  const best = p.priceTiers.at(-1);
  const { gst } = gstSplit(p.price, p.gstRate);
  const offers: { icon: typeof Tags; body: React.ReactNode }[] = [];
  if (best) {
    offers.push({
      icon: Tags,
      body: (
        <>
          <b className="font-medium text-ink-900">Bulk price:</b> {formatINR(best.price)} each on {best.minQty}+ units, {formatINR(p.price - best.price)} less per unit
        </>
      ),
    });
  }
  if (gst > 0) {
    offers.push({
      icon: ReceiptIndianRupee,
      body: (
        <>
          <b className="font-medium text-ink-900">GST invoice:</b> claim {formatINR(gst)} input tax credit per unit (HSN {p.hsnCode})
        </>
      ),
    });
  }
  if (p.warrantyMonths) {
    offers.push({
      icon: ShieldCheck,
      body: (
        <>
          <b className="font-medium text-ink-900">Warranty:</b> {p.warrantyMonths}-month {p.brand.name} manufacturer warranty
        </>
      ),
    });
  }
  offers.push({
    icon: FileText,
    body: (
      <>
        <b className="font-medium text-ink-900">Ordering in bulk?</b>{" "}
        <Link href={`/rfq?product=${p.slug}`} className="font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
          Get a custom quote
        </Link>
      </>
    ),
  });

  return (
    <section aria-labelledby="offers-title" className="mt-6 rounded-md border border-line">
      <h2 id="offers-title" className="border-b border-line px-[15px] py-2.5 text-base leading-6 font-medium text-ink-900">
        Offers &amp; Benefits
      </h2>
      <ul className="flex flex-col gap-3 px-[15px] py-3">
        {offers.map(({ icon: Icon, body }, i) => (
          <li key={i} className="flex items-start gap-2.5 text-sm leading-5 text-ink-700">
            <Icon aria-hidden size={18} className="mt-px shrink-0 text-brand-600" />
            <span>{body}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
