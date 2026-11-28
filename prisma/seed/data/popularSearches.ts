import type { BrandSlug } from "./brands";
import type { SubCategorySlug, TopCategorySlug } from "./categories";

type Link = { label: string; href: string };

const search = (label: string, query = label): Link => ({
  label,
  href: `/search?q=${encodeURIComponent(query.toLowerCase()).replace(/%20/g, "+")}`,
});
const cat = (label: string, slug: TopCategorySlug | SubCategorySlug): Link => ({ label, href: `/c/${slug}` });
const brand = (label: string, slug: BrandSlug): Link => ({ label, href: `/brands/${slug}` });

/** 16 groups modelled on Moglix's "Popular searches" block (DESIGN.md §5.16), 6–8 links each. */
const groups: { label: string; links: Link[] }[] = [
  {
    label: "Power Tools",
    links: [
      cat("Drill Machine", "drills"),
      cat("Angle Grinder", "angle-grinders"),
      cat("Rotary Hammer", "rotary-hammers"),
      cat("Impact Driver", "impact-drivers"),
      cat("Circular Saw", "circular-saws"),
      search("Bosch Power Tools"),
      search("Dewalt Power Tools"),
      search("Makita Drill"),
    ],
  },
  {
    label: "Cutting Tools",
    links: [
      cat("Annular Cutter", "annular-cutters"),
      cat("TCT Hole Saw", "tct-hole-saws"),
      search("HSS Drill Bit Set"),
      cat("Core Cutter", "core-cutters"),
      cat("Tap and Die Set", "taps-dies"),
      cat("Hand Reamer", "reamers"),
    ],
  },
  {
    label: "Measuring Instruments",
    links: [
      cat("Vernier Caliper", "vernier-calipers"),
      search("Digital Caliper"),
      cat("Outside Micrometer", "micrometers"),
      cat("Dial Indicator", "dial-indicators"),
      cat("Height Gauge", "height-gauges"),
      cat("Laser Distance Meter", "laser-distance-meters"),
      cat("Measuring Tape", "measuring-tapes"),
    ],
  },
  {
    label: "Hand Tools",
    links: [
      search("Spanner Set"),
      search("Combination Plier"),
      cat("Screwdriver Set", "screwdrivers"),
      cat("Socket Set", "socket-sets"),
      search("Ball Pein Hammer"),
      cat("Tool Kit", "tool-kits"),
      search("Adjustable Wrench"),
    ],
  },
  {
    label: "Safety Shoes",
    links: [
      search("Karam Safety Shoes"),
      search("Udyogi Safety Shoes"),
      search("Steel Toe Shoes"),
      search("High Ankle Safety Shoes"),
      search("Sneaker Safety Shoes"),
      search("Safety Shoes Size 8"),
    ],
  },
  {
    label: "Safety Equipment",
    links: [
      cat("Safety Helmet", "safety-helmets"),
      cat("Safety Goggles", "safety-goggles"),
      search("Cut Resistant Gloves"),
      search("Nitrile Gloves"),
      search("FFP2 Mask"),
      search("Half Face Respirator"),
    ],
  },
  {
    label: "Welding",
    links: [
      search("Inverter Welding Machine"),
      cat("ARC Welding Machine", "welding-machines"),
      search("6013 Electrodes"),
      search("7018 Electrodes"),
      search("Auto Darkening Helmet"),
      search("Electrode Holder"),
      search("Welding Cable"),
    ],
  },
  {
    label: "Abrasives",
    links: [
      search("Cutting Wheel 4 inch"),
      cat("Grinding Wheel", "grinding-wheels"),
      cat("Flap Disc", "flap-discs"),
      search("Chop Saw Wheel"),
      cat("Sanding Belt", "sanding-belts"),
      search("Bench Grinder Wheel"),
    ],
  },
  {
    label: "Electricals",
    links: [
      search("1.5 sq mm Wire"),
      search("2.5 sq mm Wire"),
      search("Polycab Wire"),
      cat("MCB", "mcbs"),
      search("RCCB"),
      cat("Extension Board", "extension-boards"),
      search("Power Tool Battery"),
    ],
  },
  {
    label: "Pneumatics",
    links: [
      cat("Air Compressor", "air-compressors"),
      search("Tyre Inflator"),
      cat("Air Impact Wrench", "air-impact-wrenches"),
      cat("Spray Gun", "spray-guns"),
      search("Air Hose"),
      search("Quick Coupler"),
    ],
  },
  {
    label: "Workholding",
    links: [
      cat("Bench Vice", "bench-vices"),
      cat("Drill Machine Vice", "drill-machine-vices"),
      cat("C Clamp", "c-clamps"),
      cat("Toggle Clamp", "toggle-clamps"),
      cat("Magnetic Base", "magnetic-bases"),
      search("Magnetic Stand for Dial Indicator"),
    ],
  },
  {
    label: "Top Brands",
    links: [
      brand("Bosch", "bosch"),
      brand("Dewalt", "dewalt"),
      brand("Makita", "makita"),
      brand("Stanley", "stanley"),
      brand("Magicut", "magicut"),
      brand("KPT", "kpt"),
      brand("Insize", "insize"),
      brand("Mitutoyo", "mitutoyo"),
    ],
  },
  {
    label: "Indian Brands",
    links: [
      brand("Taparia", "taparia"),
      brand("Jhalani", "jhalani"),
      brand("Eastman", "eastman"),
      brand("Karam", "karam"),
      brand("Udyogi", "udyogi"),
      brand("Cumi", "cumi"),
      brand("Ador", "ador"),
      brand("Polycab", "polycab"),
    ],
  },
  {
    label: "Cordless Tools",
    links: [
      search("12V Impact Driver"),
      search("18V Impact Driver"),
      cat("Cordless Combo Kit", "cordless-combo-kits"),
      search("18V Battery"),
      search("Cordless Tyre Inflator"),
      search("Brushless Impact Driver"),
    ],
  },
  {
    label: "Fabrication Essentials",
    links: [
      search("Magnetic Drill Cutter"),
      search("Weldon Shank Cutter"),
      search("Cutting Disc Pack of 25"),
      search("Welding Gloves"),
      search("100mm Angle Grinder"),
      search("Depressed Centre Wheel"),
    ],
  },
  {
    label: "Bulk & Business",
    links: [
      search("Bulk Safety Shoes"),
      search("Bulk Cutting Wheels"),
      search("Tools with GST Invoice"),
      { label: "Request for Quote", href: "/rfq" },
      search("Industrial Tools Noida"),
      search("Tools Supplier Delhi NCR"),
    ],
  },
];

export const popularSearchGroups = groups.map((g, gi) => {
  const groupId = `psg-${g.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return {
    id: groupId,
    label: g.label,
    position: gi + 1,
    links: g.links.map((l, li) => ({ id: `${groupId}-${li + 1}`, ...l, position: li + 1 })),
  };
});
