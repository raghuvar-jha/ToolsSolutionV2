# Design references

Moglix screenshots used as **layout references only** (DESIGN.md, SPEC §8). Colours, logo and copy come from the Tools Solutions theme, never from these images. Do not copy Moglix assets (images, logos, icons, fonts) into the project.

- Catalogue and public pages (20–36) are captured by `pnpm capture:pages` (`scripts/capture-pages.ts`): 1440×900 viewport, DPR 1, scrollbar hidden.
- Home sections (00–14) were captured separately at a higher DPR. Measure them in CSS px.

| File | What it shows | Status |
| --- | --- | --- |
| `00-home-full.png` | Home page, full length | ✅ |
| `01-promo-strip.png` | Promo strip above the header | ✅ |
| `02-header.png` | Header: logo, location, search, login, track order, cart | ✅ |
| `03-category-rail.png` | Category rail under the header | ✅ |
| `03b-mega-menu.png` | Category rail mega menu open | ✅ |
| `04-hero.png` | Hero carousel | ✅ |
| `05-promo-banners.png` | Promo banners row | ✅ |
| `06-cities-delivery.png` | Cities with 24 hours delivery | ✅ |
| `07-bestsellers.png` | Bestsellers carousel | ✅ |
| `07b-product-card-hover.png` | Product card hover state | ✅ |
| `08-service-banners.png` | Service banners | ✅ |
| `09-category-showcase.png` | Category showcase block | ✅ |
| `10-featured-arrivals.png` | Featured arrivals | ✅ |
| `11-customer-reviews.png` | Customer reviews | ✅ |
| `12-seo-content.png` | SEO content block | ✅ |
| `13-footer.png` | Footer | ✅ |
| `14-search-suggest.png` | Search suggestions dropdown | ✅ |
| `20-plp.png` | PLP: Power Tools › Drill Machines, full page | ✅ |
| `21-plp-filters.png` | PLP left filter sidebar (element) | ✅ |
| `22-pdp.png` | PDP (Bosch GSB 600): top of page to end of gallery and buy box | ✅ |
| `22b-pdp-full.png` | PDP, full page | ✅ |
| `22c-pdp-gallery-zoom.png` | PDP main image hovered: zoom lens and zoom pane (viewport) | ✅ |
| `23-pdp-specs.png` | PDP "About This Product": key features, specifications table, details (element) | ✅ |
| `24-pdp-reviews.png` | PDP "Reviews & Ratings" (element) | ✅ |
| `25-brand-store.png` | Bosch brand store, full page | ✅ |
| `30-cart.png` | Cart (`/checkout`) with one item, full page | ✅ |
| `31-checkout-address.png` | Checkout address step | ⛔ capture manually: needs a logged-in Moglix checkout (the capture rules forbid logging in) |
| `32-checkout-payment.png` | Checkout payment step | ⛔ capture manually: needs login |
| `33-order-success.png` | Order confirmation | ⛔ capture manually: needs a real order |
| `34-login.png` | Login / sign-up popup (viewport) | ✅ |
| `35-track-order.png` | Track Order: Moglix has no public tracking page, so this is the login gate the header link opens (viewport) | ✅ |
| `36-404.png` | 404 page, full page | ✅ |
