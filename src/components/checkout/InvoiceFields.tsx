"use client";

import { useId } from "react";

import { formatINR } from "@/lib/format";
import { parseGstin } from "@/lib/gstin";
import { rupees } from "@/lib/pricing";
import { useCartStore } from "@/lib/stores/cart";

/** Validation for the invoice block; null when it is off or valid. */
export function invoiceError(inv: { enabled: boolean; gstin: string; companyName: string }): { gstin?: string; companyName?: string } | null {
  if (!inv.enabled) return null;
  const g = parseGstin(inv.gstin);
  const errs = { ...(g.ok ? {} : { gstin: g.error }), ...(inv.companyName.trim().length < 2 ? { companyName: "Enter the business name on the GST invoice" } : {}) };
  return Object.keys(errs).length ? errs : null;
}

/**
 * DESIGN.md §10.2 "Get GST Invoice" (30-cart.png): an 18px checkbox, "Get GST Invoice" 14/500 and
 * "Claim ₹X on your input tax credit" (amount in success). Checked, it opens GSTIN + business name;
 * the GSTIN is checked (format, state code, check digit) as you type. Stored with the cart.
 */
export function InvoiceFields({ gstPaise, showErrors }: { gstPaise: number; showErrors: boolean }) {
  const invoice = useCartStore((s) => s.invoice);
  const setInvoice = useCartStore((s) => s.setInvoice);
  const id = useId();
  const parsed = invoice.gstin ? parseGstin(invoice.gstin) : null;
  const errs = invoiceError(invoice);
  const field =
    "mt-1 h-10 w-full rounded-sm border border-line-strong px-3 text-sm text-ink-900 uppercase placeholder:text-ink-500 placeholder:normal-case focus:border-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

  return (
    <section aria-label="GST invoice" className="rounded-md border border-line bg-white px-[15px] py-3.5">
      <label className="flex cursor-pointer items-center gap-3">
        <input
          type="checkbox"
          checked={invoice.enabled}
          onChange={(e) => setInvoice({ enabled: e.target.checked })}
          aria-expanded={invoice.enabled}
          aria-controls={`${id}-fields`}
          className="size-[18px] shrink-0 accent-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <span className="text-sm leading-5">
          <span className="font-medium text-ink-900">Get GST Invoice</span>{" "}
          <span className="text-xs text-ink-500">
            Claim <b className="font-bold text-success">{formatINR(rupees(gstPaise))}</b> on your input tax credit
          </span>
        </span>
      </label>
      {invoice.enabled && (
        <div id={`${id}-fields`} className="mt-3.5 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor={`${id}-gstin`} className="text-xs font-medium text-ink-700">
              GSTIN
            </label>
            <input
              id={`${id}-gstin`}
              value={invoice.gstin}
              maxLength={15}
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setInvoice({ gstin: e.target.value.toUpperCase().replace(/[^0-9A-Z]/g, "") })}
              placeholder="15-character GSTIN, e.g. 09ABCDE1234F1Z5"
              aria-invalid={Boolean(showErrors && errs?.gstin)}
              aria-describedby={`${id}-gstin-msg`}
              className={field}
            />
            <p id={`${id}-gstin-msg`} className="mt-1 min-h-4 text-xs leading-4">
              {parsed?.ok ? (
                <span className="text-success">Valid GSTIN · registered in {parsed.state}</span>
              ) : showErrors || invoice.gstin.length === 15 ? (
                <span className="text-ink-900">{errs?.gstin}</span>
              ) : null}
            </p>
          </div>
          <div>
            <label htmlFor={`${id}-co`} className="text-xs font-medium text-ink-700">
              Business name
            </label>
            <input
              id={`${id}-co`}
              value={invoice.companyName}
              maxLength={120}
              autoComplete="organization"
              onChange={(e) => setInvoice({ companyName: e.target.value })}
              placeholder="As registered for GST"
              aria-invalid={Boolean(showErrors && errs?.companyName)}
              aria-describedby={`${id}-co-msg`}
              className={`${field} normal-case`}
            />
            <p id={`${id}-co-msg`} className="mt-1 min-h-4 text-xs leading-4 text-ink-900">
              {showErrors && errs?.companyName}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
