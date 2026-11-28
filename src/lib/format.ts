const inrGrouping = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
const inrGroupingPaise = new Intl.NumberFormat("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format a rupee amount with Indian digit grouping: `₹1,299`, `₹1,00,000`.
 * Decimals are shown (always two) only when the paise part is non-zero: `₹1,299.50`.
 */
export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`formatINR: expected a finite number, got ${amount}`);
  }
  const paise = Math.round(Math.abs(amount) * 100);
  const rupees = paise / 100;
  const body = paise % 100 === 0 ? inrGrouping.format(rupees) : inrGroupingPaise.format(rupees);
  return `${amount < 0 && paise !== 0 ? "-" : ""}₹${body}`;
}

/**
 * Discount percentage off MRP, rounded to the nearest whole number.
 * Returns 0 when there is no discount (price ≥ MRP) or the MRP is not positive.
 */
export function discountPct(mrp: number, price: number): number {
  if (!(mrp > 0) || !(price < mrp)) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}
