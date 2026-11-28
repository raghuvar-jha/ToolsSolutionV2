# docs/design — Reference screenshots

Claude Code builds each section by looking at these images. The better the crops, the closer the result.

## How to capture (Moglix)
1. Chrome → moglix.com → DevTools → **Toggle device toolbar** → set **Responsive 1440 × 900**, **DPR 1**.
2. Close any popups and set a location so the delivery widgets render.
3. Use DevTools → ⋮ → **Capture node screenshot** on the section's root element. This gives an exact crop with no scrollbars.
4. Save as **PNG** using the exact filenames below.
5. Optional but very useful: capture the same section at **390 × 844** (mobile) and add `-m` (e.g. `07-bestsellers-m.png`).

## Required for home (Phase 2–3)
| File | What to capture | Status |
|---|---|---|
| `00-home-full.png` | Full home page (already provided) | ✅ |
| `01-promo-strip.png` | Black "Moglix Business" strip | ☐ |
| `02-header.png` | Logo, location, search, Login/Track/Cart | ☐ |
| `03-category-rail.png` | Icon row (24 hrs Delivery … Mogli Express) | ☐ |
| `03b-mega-menu.png` | Rail item hovered with dropdown open | ☐ |
| `04-hero.png` | Hero banner + tab bar under it | ☐ |
| `05-promo-banners.png` | Row of 4 small banners | ☐ |
| `06-cities-delivery.png` | Dark "Cities with 24 Hours Delivery" panel | ☐ |
| `07-bestsellers.png` | BESTSELLERS title + full row | ☐ |
| `07b-product-card-hover.png` | One card hovered (zoom in 200%) | ☐ |
| `08-service-banners.png` | Credlix / Brand Store / Track Order row | ☐ |
| `09-category-showcase.png` | One full block (e.g. ELECTRICALS: brands, tiles, products) | ☐ |
| `10-featured-arrivals.png` | Featured Arrivals block | ☐ |
| `11-customer-reviews.png` | Customer Reviews panel | ☐ |
| `12-seo-content.png` | SEO text block (top part is enough) | ☐ |
| `13-footer.png` | **Entire footer to the very bottom**. The full-page capture cuts off here. | ☐ **important** |
| `14-search-suggest.png` | Search box typed into, dropdown open | ☐ |

## Client theme (Tools Solutions)
| File | What | Status |
|---|---|---|
| `ts-home-full.png` | Current Tools Solutions page (already provided) | ✅ |
| `ts-partners.png` | "Our Partners" strip | ☐ (crop from ts-home-full) |
| `ts-certifications.png` | Certifications block | ☐ (crop from ts-home-full) |
| `../../public/images/brand/logo-dark.svg` + `logo-light.svg` | Tools Solutions logo, vector | ☐ **needed from client** |

## Needed later (Phase 4–5)
`20-plp.png`, `21-plp-filters.png`, `22-pdp.png`, `23-pdp-specs.png`, `24-pdp-reviews.png`, `25-brand-store.png`, `30-cart.png`, `31-checkout-address.png`, `32-checkout-payment.png`, `33-order-success.png`, `34-login.png`, `35-track-order.png`, `36-404.png`.