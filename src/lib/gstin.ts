import { GST_STATE_CODES } from "./gst-state";

const CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const FORMAT = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

/** GSTIN check character (mod-36 weighted sum of the first 14 characters). */
export function gstinCheckChar(first14: string): string {
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const v = CHARS.indexOf(first14[i] ?? "") * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(v / 36) + (v % 36);
  }
  return CHARS[(36 - (sum % 36)) % 36] ?? "";
}

/**
 * Validates a GSTIN: 15 characters (state code · PAN · entity · Z · check), a known state code, and
 * the check character. Returns the normalised GSTIN and its state, or an error message.
 */
export function parseGstin(raw: string): { ok: true; gstin: string; state: string } | { ok: false; error: string } {
  const gstin = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (!FORMAT.test(gstin)) return { ok: false, error: "Enter a valid 15-character GSTIN" };
  const state = GST_STATE_CODES[gstin.slice(0, 2)];
  if (!state) return { ok: false, error: "GSTIN state code is not valid" };
  if (gstinCheckChar(gstin.slice(0, 14)) !== gstin[14]) return { ok: false, error: "GSTIN check digit doesn't match. Please re-check it" };
  return { ok: true, gstin, state };
}
