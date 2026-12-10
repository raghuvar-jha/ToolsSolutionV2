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

/** `art` is the artwork file (client-supplied for the hero); slides may share one. */
const hero = (key: string, art: string, position: number, title: string, subtitle: string, href: string): SeedBanner => ({
  id: `banner-hero-${key}`,
  slot: "HERO",
  title,
  subtitle,
  imageUrl: `/images/banners/hero/${art}.webp`,
  mobileImageUrl: `/images/banners/hero/${art}-mobile.webp`,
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

/** SPEC §5.1: 3 HERO (title/subtitle feed the hero tab bar), 4 PROMO4, 3 SERVICE3 (DESIGN.md §5.9). */
export const banners: SeedBanner[] = [
  // Client-supplied artwork (cropped from the client's screenshot): all three slides use the Power Pixel banner.
  hero("power-pixel-cctv", "power-pixel", 1, "POWER PIXEL CCTV", "We are always watching", "/rfq"),
  hero("power-pixel-solar", "power-pixel", 2, "SOLAR CCTV CAMERAS", "Ask for the best price", "/rfq"),
  hero("power-pixel-ptz", "power-pixel", 3, "MULTI-LENS PTZ CAMERAS", "Bulk quotes in 1 hour", "/rfq"),

  tile("PROMO4", "magicut-cutters", 1, "Magicut Annular Cutters", "Upto 41% OFF", "/brands/magicut"),
  tile("PROMO4", "welding-essentials", 2, "Welding Essentials", "Electrodes from ₹649", "/c/welding"),
  tile("PROMO4", "polycab-wires", 3, "Polycab House Wires", "FR wires from ₹1,090", "/c/house-wires"),
  tile("PROMO4", "cordless-kits", 4, "Cordless Combo Kits", "From ₹21,990", "/c/cordless-combo-kits"),

  // One-line titles and two-line subtitles at 1440, like 08-service-banners.png.
  tile("SERVICE3", "gst-credit", 1, "Easy GST Credit", "GST invoice on every order for full input tax credit.", "/rfq", "Request Quote"),
  tile("SERVICE3", "brand-store", 2, "TS Brand Store", "Bosch, Magicut, KPT, XPS and 20 more brands in one place.", "/brands/magicut", "Explore Store"),
  tile("SERVICE3", "track-order", 3, "Track Order", "Live status from our Noida warehouse to your site.", "/track-order", "Track Now"),
];
