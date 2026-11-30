/** Order numbers look like TS-261130-K7QXM (lib/actions/checkout.ts). */
export const ORDER_NUMBER = /^TS-\d{6}-[A-HJ-NP-Z2-9]{5}$/;

export function normalizeOrderNumber(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, "");
}
