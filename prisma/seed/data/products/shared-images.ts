import type { SubCategorySlug } from "../categories";

/**
 * Shared product photos (DESIGN.md §6): one per sub-category where a good licensed photo exists, otherwise
 * one per small group of related sub-categories. Products without a photo of their own (`img`, from the
 * client's listings) use it. Files: /images/products/shared/{key}.webp, 800×800 transparent cut-outs
 * (pnpm images:cutout).
 */
export const SHARED_PRODUCT_IMAGES = [
  // Cutting & Drilling
  { key: "annular-cutter", title: "22 mm HSS annular cutter with Weldon shank", subs: ["annular-cutters"] },
  { key: "drill-bit-set", title: "19-piece HSS metal drill bit set (1–10 mm) in an open metal case", subs: ["hss-drill-bits", "taps-dies"] },
  // Power Tools
  { key: "impact-drill", title: "13 mm corded impact drill machine with side handle", subs: ["drills", "rotary-hammers"] },
  { key: "angle-grinder", title: "100 mm (4-inch) angle grinder with side handle and guard", subs: ["angle-grinders"] },
  // Measuring & Inspection
  { key: "vernier-caliper", title: "0–150 mm stainless steel vernier caliper", subs: ["vernier-calipers"] },
  { key: "measuring-tape", title: "5 m × 19 mm steel measuring tape, chrome and black case", subs: ["measuring-tapes"] },
  // Hand Tools
  { key: "spanner-set", title: "8-piece double ended spanner set (6–22 mm) fanned out", subs: ["spanners-wrenches"] },
  { key: "combination-plier", title: "8-inch combination plier with red insulated handles", subs: ["pliers", "hammers"] },
  // Safety Supplies
  { key: "safety-helmet", title: "white industrial safety helmet with ratchet harness", subs: ["safety-helmets"] },
  { key: "safety-shoes", title: "pair of black steel-toe leather safety shoes with PU sole", subs: ["safety-shoes"] },
  // Clamping & Workholding
  { key: "bench-vice", title: "4-inch cast iron bench vice with multi-angle base", subs: ["bench-vices", "magnetic-bases"] },
  // Abrasives
  { key: "cutting-wheel", title: "stack of 4-inch (105 mm) metal cutting wheels", subs: ["cutting-wheels", "grinding-wheels"] },
  // Welding
  { key: "welding-machine", title: "200 A inverter ARC welding machine with electrode holder and earth clamp", subs: ["welding-machines", "welding-accessories"] },
  // Electricals
  { key: "house-wire", title: "90 m coil of red 1.5 sq mm FR copper house wire", subs: ["house-wires"] },
  // Pneumatics
  { key: "air-compressor", title: "24 L 2 HP oil-lubricated air compressor with wheels and gauge", subs: ["air-compressors", "pneumatic-fittings"] },
  // One photo per sub-category where Commons has a good one (pnpm images:photos).
  { key: "tct-hole-saws", title: "TCT hole saw with arbor", subs: ["tct-hole-saws"] },
  { key: "core-cutters", title: "thin-wall diamond core bits", subs: ["core-cutters"] },
  { key: "reamers", title: "Morse taper reamer", subs: ["reamers"] },
  { key: "impact-drivers", title: "cordless impact driver with battery", subs: ["impact-drivers"] },
  { key: "cordless-combo-kits", title: "cordless impact driver kit in its case", subs: ["cordless-combo-kits"] },
  { key: "circular-saws", title: "circular saw cutting timber", subs: ["circular-saws"] },
  { key: "micrometers", title: "outside micrometer", subs: ["micrometers"] },
  { key: "dial-indicators", title: "dial indicator gauge", subs: ["dial-indicators"] },
  { key: "height-gauges", title: "electronic vernier height gauge", subs: ["height-gauges"] },
  { key: "laser-distance-meters", title: "laser distance meter", subs: ["laser-distance-meters"] },
  { key: "screwdrivers", title: "screwdriver set", subs: ["screwdrivers"] },
  { key: "socket-sets", title: "socket wrench set in its case", subs: ["socket-sets"] },
  { key: "tool-kits", title: "hand tool kit laid out", subs: ["tool-kits"] },
  { key: "safety-gloves", title: "leather work gloves", subs: ["safety-gloves"] },
  { key: "safety-goggles", title: "clear safety glasses", subs: ["safety-goggles"] },
  { key: "respiratory-masks", title: "N95 respirator mask", subs: ["respiratory-masks"] },
  { key: "drill-machine-vices", title: "4-inch drill machine vice", subs: ["drill-machine-vices"] },
  { key: "c-clamps", title: "blue C-clamp", subs: ["c-clamps"] },
  { key: "toggle-clamps", title: "vertical toggle clamp", subs: ["toggle-clamps"] },
  { key: "flap-discs", title: "zirconia flap disc", subs: ["flap-discs"] },
  { key: "sanding-belts", title: "belt sander with sanding belt", subs: ["sanding-belts"] },
  { key: "electrodes", title: "welding electrodes", subs: ["electrodes"] },
  { key: "welding-helmets", title: "auto-darkening welding helmet", subs: ["welding-helmets"] },
  { key: "extension-boards", title: "multi-socket extension board", subs: ["extension-boards"] },
  { key: "mcbs", title: "4-pole MCB", subs: ["mcbs"] },
  { key: "batteries", title: "AA batteries", subs: ["batteries"] },
  { key: "air-impact-wrenches", title: "pneumatic impact wrench", subs: ["air-impact-wrenches"] },
  { key: "spray-guns", title: "HVLP paint spray gun", subs: ["spray-guns"] },
] as const satisfies readonly { key: string; title: string; subs: readonly SubCategorySlug[] }[];

export const sharedProductImageUrl = (key: string) => `/images/products/shared/${key}.webp`;

const BY_SUB = new Map<string, string>(SHARED_PRODUCT_IMAGES.flatMap((img) => img.subs.map((s) => [s, sharedProductImageUrl(img.key)] as const)));

/** The shared photo for a product's sub-category. Throws if a sub-category has no group. */
export function productImageFor(sub: string): string {
  const url = BY_SUB.get(sub);
  if (!url) throw new Error(`No shared product image for sub-category "${sub}" (prisma/seed/data/products/shared-images.ts)`);
  return url;
}

/** The client's own listing photo, cut out to transparent (scripts/art/ts-photos → pnpm images:cutout). */
export const clientImageUrl = (key: string) => `/images/products/ts/${key}.webp`;
