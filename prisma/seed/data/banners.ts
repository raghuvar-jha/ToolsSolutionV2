export type SeedBanner = {
  id: string;
  slot: "HERO" | "PROMO4" | "SERVICE3";
  title: string;
  subtitle: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  href: string;
  /** Button text, SERVICE3 only (DESIGN.md §5.9). */
  ctaLabel: string | null;
  position: number;
};

const hero = (key: string, position: number, title: string, subtitle: string, href: string): SeedBanner => ({
  id: `banner-hero-${key}`,
  slot: "HERO",
  title,
  subtitle,
  imageUrl: `/images/banners/hero/${key}.webp`,
  mobileImageUrl: `/images/banners/hero/${key}-mobile.webp`,
  href,
  ctaLabel: null,
  position,
});

const tile = (
  slot: "PROMO4" | "SERVICE3",
  key: string,
  position: number,
  title: string,
  subtitle: string,
  href: string,
  ctaLabel: string | null = null,
): SeedBanner => ({
  id: `banner-${slot.toLowerCase()}-${key}`,
  slot,
  title,
  subtitle,
  imageUrl: `/images/banners/${slot.toLowerCase()}/${key}.webp`,
  mobileImageUrl: null,
  href,
  ctaLabel,
  position,
});

/** SPEC §5.1: 5 HERO (title/subtitle feed the hero tab bar), 4 PROMO4, 3 SERVICE3 (DESIGN.md §5.9). */
export const banners: SeedBanner[] = [
  hero("black-friday", 1, "BLACK FRIDAY SALE", "Upto ₹4000 OFF", "/c/power-tools"),
  hero("power-tools-fest", 2, "POWER TOOLS FEST", "Min. 25% OFF", "/c/power-tools"),
  hero("bulk-deals", 3, "BULK BUY DEALS", "Extra 12% on 100+ Qty", "/rfq"),
  hero("measure-right", 4, "MEASURE RIGHT", "Calipers from ₹1,290", "/c/measuring-inspection"),
  hero("safety-week", 5, "SAFETY WEEK", "PPE from ₹149", "/c/safety-supplies"),

  tile("PROMO4", "magicut-cutters", 1, "Magicut Annular Cutters", "Upto 41% OFF", "/brands/magicut"),
  tile("PROMO4", "welding-essentials", 2, "Welding Essentials", "Electrodes from ₹649", "/c/welding"),
  tile("PROMO4", "polycab-wires", 3, "Polycab House Wires", "FR wires from ₹1,090", "/c/house-wires"),
  tile("PROMO4", "cordless-kits", 4, "Cordless Combo Kits", "From ₹21,990", "/c/cordless-combo-kits"),

  // One-line titles and two-line subtitles at 1440, like 08-service-banners.png.
  tile("SERVICE3", "gst-credit", 1, "Easy GST Credit", "GST invoice on every order for full input tax credit.", "/rfq", "Request Quote"),
  tile("SERVICE3", "brand-store", 2, "TS Brand Store", "Bosch, Magicut, KPT, XPS and 20 more brands in one place.", "/brands/magicut", "Explore Store"),
  tile("SERVICE3", "track-order", 3, "Track Order", "Live status from our Noida warehouse to your site.", "/track-order", "Track Now"),
];
