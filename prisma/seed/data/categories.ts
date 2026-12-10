import type { BrandSlug } from "./brands";

/**
 * SPEC §5.2 category tree. railOrder follows DESIGN.md §5.3 (11 rail items), showcaseOrder
 * follows DESIGN.md §1 #9. Pneumatics is a showcase block but not a rail item.
 */
export const topCategories = [
  {
    slug: "cutting-drilling",
    name: "Cutting & Drilling",
    railOrder: 2,
    showcaseOrder: 1,
    topBrands: ["magicut", "addison", "bosch", "kpt"],
    seoText:
      "TCT and HSS annular cutters, broach cutters, hole saws, HSS drills, reamers, taps, end mills, milling cutters and tool bits for fabrication shops, tool rooms and maintenance teams.",
    children: [
      { slug: "annular-cutters", name: "Annular Cutters" },
      { slug: "tct-hole-saws", name: "TCT Hole Saws" },
      { slug: "hss-drill-bits", name: "HSS Drill Bits" },
      { slug: "core-cutters", name: "Core Cutters" },
      { slug: "taps-dies", name: "Taps & Dies" },
      { slug: "reamers", name: "Reamers" },
      { slug: "milling-cutters", name: "Milling Cutters" },
      { slug: "tool-bits", name: "Tool Bits & Holders" },
    ],
  },
  {
    slug: "power-tools",
    name: "Power Tools",
    railOrder: 3,
    showcaseOrder: 2,
    topBrands: ["bosch", "dewalt", "makita", "kpt"],
    seoText:
      "Corded and cordless drills, angle grinders, impact drivers, rotary hammers, combo kits and circular saws from Bosch, Dewalt, Makita and more.",
    children: [
      { slug: "drills", name: "Drills" },
      { slug: "angle-grinders", name: "Angle Grinders" },
      { slug: "impact-drivers", name: "Impact Drivers" },
      { slug: "rotary-hammers", name: "Rotary Hammers" },
      { slug: "cordless-combo-kits", name: "Cordless Combo Kits" },
      { slug: "circular-saws", name: "Circular Saws" },
    ],
  },
  {
    slug: "measuring-inspection",
    name: "Measuring & Inspection",
    railOrder: 4,
    showcaseOrder: 3,
    topBrands: ["insize", "mitutoyo", "stanley", "bosch"],
    seoText:
      "Micrometers, vernier and digital calipers, dial indicators, height gauges, measuring tapes and laser distance meters for QC labs and shop floors.",
    children: [
      { slug: "micrometers", name: "Micrometers" },
      { slug: "vernier-calipers", name: "Vernier Calipers" },
      { slug: "dial-indicators", name: "Dial Indicators" },
      { slug: "height-gauges", name: "Height Gauges" },
      { slug: "measuring-tapes", name: "Measuring Tapes" },
      { slug: "laser-distance-meters", name: "Laser Distance Meters" },
    ],
  },
  {
    slug: "hand-tools",
    name: "Hand Tools",
    railOrder: 5,
    showcaseOrder: 4,
    topBrands: ["taparia", "jhalani", "stanley", "unbrako"],
    seoText:
      "Spanners, Allen keys, torque wrenches, pliers, screwdrivers, socket sets, hammers, saw blades and complete tool kits for maintenance, automotive and electrical work.",
    children: [
      { slug: "spanners-wrenches", name: "Spanners & Wrenches" },
      { slug: "pliers", name: "Pliers" },
      { slug: "screwdrivers", name: "Screwdrivers" },
      { slug: "socket-sets", name: "Socket Sets" },
      { slug: "hammers", name: "Hammers" },
      { slug: "tool-kits", name: "Tool Kits" },
      { slug: "saw-blades", name: "Saws & Blades" },
    ],
  },
  {
    slug: "safety-supplies",
    name: "Safety Supplies",
    railOrder: 6,
    showcaseOrder: 5,
    topBrands: ["karam", "udyogi", "3m", "ingco"],
    seoText:
      "IS-certified safety shoes, helmets, gloves, goggles and respiratory masks for factories, construction sites and warehouses.",
    children: [
      { slug: "safety-shoes", name: "Safety Shoes" },
      { slug: "safety-helmets", name: "Safety Helmets" },
      { slug: "safety-gloves", name: "Safety Gloves" },
      { slug: "safety-goggles", name: "Safety Goggles" },
      { slug: "respiratory-masks", name: "Respiratory Masks" },
    ],
  },
  {
    slug: "clamping-workholding",
    name: "Clamping & Workholding",
    railOrder: 7,
    showcaseOrder: 6,
    topBrands: ["p-tech", "unbrako", "xps", "lps"],
    seoText:
      "Bench vices, drill machine vices, C-clamps, toggle clamps, strap clamps, T-bolts, magnetic bases and socket head screws to hold work steady on the bench, machine table and fixture.",
    children: [
      { slug: "bench-vices", name: "Bench Vices" },
      { slug: "drill-machine-vices", name: "Drill Machine Vices" },
      { slug: "c-clamps", name: "C-Clamps" },
      { slug: "toggle-clamps", name: "Toggle Clamps" },
      { slug: "magnetic-bases", name: "Magnetic Bases" },
      { slug: "machine-clamping", name: "Clamping Studs & T-Bolts" },
      { slug: "fasteners", name: "Socket Screws & Fasteners" },
    ],
  },
  {
    slug: "abrasives",
    name: "Abrasives",
    railOrder: 8,
    showcaseOrder: 7,
    topBrands: ["norton", "cumi", "bosch", "3m"],
    seoText:
      "Cutting wheels, grinding wheels, flap discs and sanding belts in bulk packs for fabrication, finishing and maintenance.",
    children: [
      { slug: "cutting-wheels", name: "Cutting Wheels" },
      { slug: "grinding-wheels", name: "Grinding Wheels" },
      { slug: "flap-discs", name: "Flap Discs" },
      { slug: "sanding-belts", name: "Sanding Belts" },
    ],
  },
  {
    slug: "welding",
    name: "Welding",
    railOrder: 9,
    showcaseOrder: 8,
    topBrands: ["ador", "esab", "ingco", "udyogi"],
    seoText:
      "Inverter and rectifier welding machines, mild steel, low-hydrogen and stainless electrodes, welding helmets and accessories.",
    children: [
      { slug: "welding-machines", name: "Welding Machines" },
      { slug: "electrodes", name: "Electrodes" },
      { slug: "welding-helmets", name: "Welding Helmets" },
      { slug: "welding-accessories", name: "Welding Accessories" },
    ],
  },
  {
    slug: "electricals",
    name: "Electricals",
    railOrder: 10,
    showcaseOrder: 9,
    topBrands: ["polycab", "bosch", "dewalt", "ingco"],
    seoText:
      "FR and FRLS house wires, extension boards, MCBs, RCCBs and Li-ion power tool batteries for electricians and site teams.",
    children: [
      { slug: "house-wires", name: "House Wires" },
      { slug: "extension-boards", name: "Extension Boards" },
      { slug: "mcbs", name: "MCBs" },
      { slug: "batteries", name: "Batteries" },
    ],
  },
  {
    slug: "pneumatics",
    name: "Pneumatics",
    railOrder: null,
    showcaseOrder: 10,
    topBrands: ["ingco", "stanley", "p-tech", "dewalt"],
    seoText:
      "Air compressors, tyre inflators, air impact wrenches, spray guns, hoses and fittings for garages, paint shops and assembly lines.",
    children: [
      { slug: "air-compressors", name: "Air Compressors" },
      { slug: "air-impact-wrenches", name: "Air Impact Wrenches" },
      { slug: "spray-guns", name: "Spray Guns" },
      { slug: "pneumatic-fittings", name: "Pneumatic Fittings" },
    ],
  },
] as const satisfies readonly {
  slug: string;
  name: string;
  railOrder: number | null;
  showcaseOrder: number;
  topBrands: readonly [BrandSlug, BrandSlug, BrandSlug, BrandSlug];
  seoText: string;
  children: readonly { slug: string; name: string }[];
}[];

/**
 * Rail-only collections (DESIGN.md §5.3 items 1 and 11, both badged NEW). They are top-level
 * categories with no products of their own: "24 hrs Delivery" lists is24hr products.
 */
export const railCollections = [
  { slug: "24-hrs-delivery", name: "24 hrs Delivery", railOrder: 1, isNew: true },
  { slug: "ts-express", name: "TS Express", railOrder: 11, isNew: true },
] as const;

export type TopCategorySlug = (typeof topCategories)[number]["slug"];
type TopCategory = (typeof topCategories)[number];
export type SubCategorySlugOf<T extends TopCategorySlug> = Extract<
  TopCategory,
  { slug: T }
>["children"][number]["slug"];
export type SubCategorySlug = TopCategory["children"][number]["slug"];

export const categoryIconUrl = (slug: string) => `/images/icons/categories/${slug}.webp`;
/** Top categories only: 10 photo tiles. Sub-categories reuse their first product's photo (subCategoryImageUrl). */
export const categoryImageUrl = (slug: TopCategorySlug) => `/images/categories/${slug}.webp`;
