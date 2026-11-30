import { formatINR } from "@/lib/format";
import { rupees } from "@/lib/pricing";

export type SummaryTotals = {
  units: number;
  itemsMrp: number;
  discount: number;
  taxable: number;
  gst: number;
  cgst: number;
  sgst: number;
  igst: number;
  shipping: number;
  total: number;
  supply: "INTRA" | "INTER" | null;
};

const money = (paise: number) => formatINR(rupees(paise));

/**
 * DESIGN.md §10.2 Payment Summary (30-cart.png, right): 18/24 500 title over a 1px rule; rows 15/20
 * ink-700 at 32.5 pitch (values right); Item Discount in success; the GST rows follow the place of
 * supply (CGST + SGST in Uttar Pradesh, IGST elsewhere, one "Total GST" row until the state is known);
 * Amount Payable 15/700 between rules; a success-tinted "You're saving" strip.
 */
export function PaymentSummary({ t, title = "Payment Summary", className = "" }: { t: SummaryTotals; title?: string; className?: string }) {
  const row = "flex items-start justify-between gap-4 px-[15px] py-[6px] text-[15px] leading-5 text-ink-700";
  return (
    <section aria-labelledby="pay-summary" className={`overflow-hidden rounded-md bg-white ${className}`}>
      <h2 id="pay-summary" className="border-b border-line px-[15px] py-[15px] text-lg leading-6 font-medium text-ink-900">
        {title}
      </h2>
      <dl className="py-[9px]">
        <div className={row}>
          <dt>
            MRP ({t.units} {t.units === 1 ? "Item" : "Items"})
          </dt>
          <dd>{money(t.itemsMrp)}</dd>
        </div>
        {t.discount > 0 && (
          <div className={row}>
            <dt>Item Discount</dt>
            <dd className="text-success">-{money(t.discount)}</dd>
          </div>
        )}
        <div className={row}>
          <dt>Price (excl. GST)</dt>
          <dd>{money(t.taxable)}</dd>
        </div>
        {t.supply === "INTRA" ? (
          <>
            <div className={row}>
              <dt>CGST</dt>
              <dd>{money(t.cgst)}</dd>
            </div>
            <div className={row}>
              <dt>SGST</dt>
              <dd>{money(t.sgst)}</dd>
            </div>
          </>
        ) : t.supply === "INTER" ? (
          <div className={row}>
            <dt>IGST</dt>
            <dd>{money(t.igst)}</dd>
          </div>
        ) : (
          <div className={row}>
            <dt>
              Total GST
              <span className="block text-[10px] leading-3 text-ink-500">CGST + SGST or IGST, set by the delivery state</span>
            </dt>
            <dd>{money(t.gst)}</dd>
          </div>
        )}
        <div className={row}>
          <dt>Shipping</dt>
          <dd className={t.shipping === 0 ? "font-medium text-success uppercase" : ""}>{t.shipping === 0 ? "Free" : money(t.shipping)}</dd>
        </div>
      </dl>
      <div className="flex items-center justify-between border-t border-line px-[15px] py-[13px] text-[15px] leading-5 font-bold text-ink-900">
        <span>Amount Payable</span>
        <span>{money(t.total)}</span>
      </div>
      {t.discount > 0 && <p className="bg-success/10 px-[15px] py-2.5 text-xs leading-4 font-bold text-success">You&apos;re saving {money(t.discount)} on this order</p>}
    </section>
  );
}
