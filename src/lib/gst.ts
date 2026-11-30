/**
 * Splits a GST-inclusive price into taxable value and GST, in whole rupees (prices are stored GST
 * inclusive, SPEC §3). `base + gst === price` always holds.
 */
export function gstSplit(price: number, gstRate: number): { base: number; gst: number } {
  const base = Math.round((price * 100) / (100 + gstRate));
  return { base, gst: price - base };
}
