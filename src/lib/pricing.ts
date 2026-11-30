/**
 * Cart / order money (SPEC §5.4 prices are whole rupees, GST inclusive). Totals are in **paise** so
 * the GST split keeps its decimals; format with `formatINR(paise / 100)`.
 */

export type Tier = { minQty: number; price: number };
export type SupplyType = "INTRA" | "INTER";

/** Unit price for a quantity: the deepest bulk tier the quantity reaches, else the list price. */
export function unitPriceFor(qty: number, price: number, tiers: readonly Tier[]): number {
  return tiers.reduce((best, t) => (qty >= t.minQty && t.price < best ? t.price : best), price);
}

export type PriceLineInput = { qty: number; unitPrice: number; mrp: number; gstRate: number };

export type PricedLine = PriceLineInput & {
  /** All paise. */
  lineTotal: number;
  taxable: number;
  gst: number;
  lineMrp: number;
};

export type Totals = {
  lines: PricedLine[];
  units: number;
  itemsMrp: number;
  discount: number;
  /** GST inclusive. */
  subtotal: number;
  taxable: number;
  gst: number;
  cgst: number;
  sgst: number;
  igst: number;
  shipping: number;
  total: number;
  /** null until the delivery state is known: the GST total is the same either way, only the split differs. */
  supply: SupplyType | null;
};

/**
 * Line and order totals. Per line: taxable value = total × 100 / (100 + rate), GST = the rest.
 * INTRA (delivery in Uttar Pradesh): GST splits into equal CGST + SGST (the odd paisa goes to SGST).
 * INTER: all IGST. Shipping is free (no shipping rule exists yet).
 */
export function computeTotals(input: readonly PriceLineInput[], supply: SupplyType | null): Totals {
  const lines = input.map((l): PricedLine => {
    const lineTotal = l.unitPrice * 100 * l.qty;
    const taxable = Math.round((lineTotal * 100) / (100 + l.gstRate));
    return { ...l, lineTotal, taxable, gst: lineTotal - taxable, lineMrp: Math.max(l.mrp, l.unitPrice) * 100 * l.qty };
  });
  const sum = (f: (l: PricedLine) => number) => lines.reduce((n, l) => n + f(l), 0);

  const subtotal = sum((l) => l.lineTotal);
  const gst = sum((l) => l.gst);
  const cgst = supply === "INTRA" ? sum((l) => Math.floor(l.gst / 2)) : 0;
  const sgst = supply === "INTRA" ? gst - cgst : 0;
  const itemsMrp = sum((l) => l.lineMrp);
  const shipping = 0;

  return {
    lines,
    units: sum((l) => l.qty),
    itemsMrp,
    discount: itemsMrp - subtotal,
    subtotal,
    taxable: sum((l) => l.taxable),
    gst,
    cgst,
    sgst,
    igst: supply === "INTER" ? gst : 0,
    shipping,
    total: subtotal + shipping,
    supply,
  };
}

/** Paise → rupees for formatINR. */
export const rupees = (paise: number) => paise / 100;
