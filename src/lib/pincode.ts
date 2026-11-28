import { z } from "zod";

/** Indian PIN code: six digits, first digit 1–9. */
export const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit pincode");

/**
 * First three digits (sorting district) of the PIN for each delivery city we serve
 * (SPEC §5.1 cities). Unknown prefixes still deliver; they just show no city name.
 */
const PREFIX_TO_CITY: Record<string, string> = {
  "110": "Delhi",
  "201": "Noida",
  "122": "Gurugram",
  "121": "Faridabad",
  "560": "Bengaluru",
  "600": "Chennai",
  "400": "Mumbai",
  "411": "Pune",
  "380": "Ahmedabad",
  "500": "Hyderabad",
  "700": "Kolkata",
  "226": "Lucknow",
  "302": "Jaipur",
  "160": "Chandigarh",
  "452": "Indore",
  "641": "Coimbatore",
};

export function cityForPincode(pincode: string): string | null {
  return PREFIX_TO_CITY[pincode.slice(0, 3)] ?? null;
}
