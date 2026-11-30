/**
 * GST place of supply. Tools Solutions ships from Noida, so a delivery in Uttar Pradesh is intra-state
 * (CGST + SGST) and anywhere else is inter-state (IGST).
 */
export const SELLER_STATE = "Uttar Pradesh";

/** GST state codes (first two digits of a GSTIN) → state / UT name. */
export const GST_STATE_CODES: Record<string, string> = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "26": "Dadra and Nagar Haveli and Daman and Diu",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
};

export const INDIAN_STATES = Object.values(GST_STATE_CODES).sort((a, b) => a.localeCompare(b));

/** 3-digit PIN prefixes that settle the state, checked before the 2-digit table. null = prefix spans two states. */
const PREFIX3: Record<string, string | null> = {
  "160": null, // Chandigarh / Mohali (Punjab)
  "194": "Ladakh",
  "244": null, // Uttar Pradesh / Uttarakhand
  "246": "Uttarakhand",
  "247": null, // Saharanpur (UP) / Roorkee (Uttarakhand)
  "248": "Uttarakhand",
  "249": "Uttarakhand",
  "262": null, // Pilibhit (UP) / Pithoragarh (Uttarakhand)
  "263": "Uttarakhand",
  "396": null, // Gujarat / Dadra and Nagar Haveli and Daman and Diu
  "403": "Goa",
  "605": null, // Tamil Nadu / Puducherry
  "737": "Sikkim",
  "744": "Andaman and Nicobar Islands",
  "790": "Arunachal Pradesh",
  "791": "Arunachal Pradesh",
  "792": "Arunachal Pradesh",
  "793": "Meghalaya",
  "794": "Meghalaya",
  "795": "Manipur",
  "796": "Mizoram",
  "797": "Nagaland",
  "798": "Nagaland",
  "799": "Tripura",
  "814": "Jharkhand",
  "815": "Jharkhand",
  "816": "Jharkhand",
};

/** India Post 2-digit sorting zones. Zones split between states are left out (→ null). */
const PREFIX2: Record<string, string> = {
  "11": "Delhi",
  "12": "Haryana",
  "13": "Haryana",
  "14": "Punjab",
  "15": "Punjab",
  "17": "Himachal Pradesh",
  "18": "Jammu and Kashmir",
  "19": "Jammu and Kashmir",
  ...Object.fromEntries(["20", "21", "22", "23", "24", "25", "26", "27", "28"].map((p) => [p, "Uttar Pradesh"])),
  "30": "Rajasthan",
  "31": "Rajasthan",
  "32": "Rajasthan",
  "33": "Rajasthan",
  "34": "Rajasthan",
  "36": "Gujarat",
  "37": "Gujarat",
  "38": "Gujarat",
  "39": "Gujarat",
  "40": "Maharashtra",
  "41": "Maharashtra",
  "42": "Maharashtra",
  "43": "Maharashtra",
  "44": "Maharashtra",
  "45": "Madhya Pradesh",
  "46": "Madhya Pradesh",
  "47": "Madhya Pradesh",
  "48": "Madhya Pradesh",
  "49": "Chhattisgarh",
  "50": "Telangana",
  "51": "Andhra Pradesh",
  "52": "Andhra Pradesh",
  "53": "Andhra Pradesh",
  "56": "Karnataka",
  "57": "Karnataka",
  "58": "Karnataka",
  "59": "Karnataka",
  "60": "Tamil Nadu",
  "61": "Tamil Nadu",
  "62": "Tamil Nadu",
  "63": "Tamil Nadu",
  "64": "Tamil Nadu",
  "67": "Kerala",
  "68": "Kerala",
  "69": "Kerala",
  "70": "West Bengal",
  "71": "West Bengal",
  "72": "West Bengal",
  "73": "West Bengal",
  "74": "West Bengal",
  "75": "Odisha",
  "76": "Odisha",
  "77": "Odisha",
  "78": "Assam",
  "80": "Bihar",
  "83": "Jharkhand",
  "84": "Bihar",
  "85": "Bihar",
};

/**
 * Best guess of the state for a PIN code, used for the cart's GST estimate and to prefill the address
 * form. Returns null where a prefix spans two states; the address form's State field is what counts.
 */
export function stateForPincode(pincode: string): string | null {
  if (!/^[1-9]\d{5}$/.test(pincode)) return null;
  const p3 = pincode.slice(0, 3);
  if (p3 in PREFIX3) return PREFIX3[p3] ?? null;
  return PREFIX2[pincode.slice(0, 2)] ?? null;
}

export function supplyTypeFor(state: string | null): "INTRA" | "INTER" | null {
  if (!state) return null;
  return state === SELLER_STATE ? "INTRA" : "INTER";
}
