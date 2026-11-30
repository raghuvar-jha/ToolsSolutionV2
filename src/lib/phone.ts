/** Indian mobile: 10 digits starting 6–9. Accepts +91 / 91 / 0 prefixes, spaces and dashes; returns the 10 digits or null. */
export function normalizeMobile(raw: string): string | null {
  const digits = raw.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=\d{10}$)/, "");
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

/** "98•••••210" for display in places other people may see (track-order results). */
export const maskMobile = (p: string) => `${p.slice(0, 2)}${"•".repeat(5)}${p.slice(-3)}`;
