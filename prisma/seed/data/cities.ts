import type { SubCategorySlug } from "./categories";

/** SPEC §5.1: 15 cities, 10 categories each. startingFrom is computed in the seed from product prices. */
export const cities = [
  "Delhi-NCR",
  "Noida",
  "Gurugram",
  "Bengaluru",
  "Chennai",
  "Mumbai",
  "Pune",
  "Ahmedabad",
  "Hyderabad",
  "Kolkata",
  "Lucknow",
  "Jaipur",
  "Chandigarh",
  "Indore",
  "Coimbatore",
].map((name, i) => ({ slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, position: i + 1 }));

/**
 * The 20 fastest-moving sub-categories. Each city shows 10 of them, rotated so neighbouring
 * cities lead with different categories (e.g. wires in Delhi-NCR, cutters in Noida).
 */
const POOL = [
  "house-wires",
  "annular-cutters",
  "drills",
  "safety-shoes",
  "angle-grinders",
  "cutting-wheels",
  "measuring-tapes",
  "welding-machines",
  "electrodes",
  "spanners-wrenches",
  "vernier-calipers",
  "safety-helmets",
  "mcbs",
  "air-compressors",
  "bench-vices",
  "hss-drill-bits",
  "tool-kits",
  "safety-gloves",
  "extension-boards",
  "micrometers",
] as const satisfies readonly SubCategorySlug[];

export const cityCategorySlugs = (cityIndex: number): SubCategorySlug[] =>
  Array.from({ length: 10 }, (_, i) => POOL[(cityIndex * 3 + i) % POOL.length] as SubCategorySlug);
