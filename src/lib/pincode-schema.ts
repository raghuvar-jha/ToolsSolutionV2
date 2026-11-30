import { z } from "zod";

/**
 * Indian PIN code: six digits, first digit 1–9. Kept apart from lib/pincode.ts so zod stays out of the
 * home page bundle; LocationPicker imports this on demand (popover open / submit).
 */
export const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode");
