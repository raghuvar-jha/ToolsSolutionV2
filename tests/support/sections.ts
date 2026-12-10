/**
 * DESIGN.md §1, top to bottom, as `data-section` names (kebab-case of the component, CLAUDE.md).
 * `pending` marks sections that have no component yet: their e2e checks run as test.fixme so the
 * report lists them instead of hiding them. Remove the flag when the section lands.
 * `blocks`: one wrapper holding a block per showcase category. `env`: rendered only when that variable is set.
 */
export const HOME_SECTIONS: { name: string; ref?: string; pending?: true; blocks?: true; env?: string }[] = [
  { name: "promo-strip", ref: "01-promo-strip.png" },
  { name: "header", ref: "02-header.png" },
  { name: "category-rail", ref: "03-category-rail.png" },
  { name: "hero-carousel", ref: "04-hero.png" },
  { name: "promo-banners-4", ref: "05-promo-banners.png" },
  { name: "cities-delivery", ref: "06-cities-delivery.png", pending: true },
  { name: "bestsellers", ref: "07-bestsellers.png" },
  { name: "service-banners-3", ref: "08-service-banners.png" },
  { name: "category-showcase", ref: "09-category-showcase.png", blocks: true },
  { name: "featured-arrivals", ref: "10-featured-arrivals.png", pending: true },
  { name: "partners", pending: true },
  { name: "customer-reviews", ref: "11-customer-reviews.png" },
  { name: "certifications" },
  { name: "seo-content", ref: "12-seo-content.png", pending: true },
  { name: "popular-searches", pending: true },
  { name: "value-props", ref: "13-footer.png" },
  { name: "footer", ref: "13-footer.png" },
  { name: "whatsapp-fab", env: "NEXT_PUBLIC_WHATSAPP_NUMBER" },
];

/** Reference image per non-home section, for the visual contact sheet. */
export const PAGE_SECTION_REFS: Record<string, string> = {
  "product-listing": "20-plp.png",
  "product-detail": "22-pdp.png",
  "similar-products": "22b-pdp-full.png",
  cart: "30-cart.png",
  login: "34-login.png",
  "track-order": "35-track-order.png",
  "not-found": "36-404.png",
};
