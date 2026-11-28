# PROMPTS.md — Build playbook

Paste these prompts into Claude Code one at a time, in order. Each one is scoped so it can be checked before you move on.
Every prompt assumes Claude has already read `CLAUDE.md`. Keep `/dev/compare` open in a browser while working.

> **Rule for every UI prompt:** *"Open the reference image in `docs/design/` first and describe the exact measurements you see before writing code."* This one sentence is what makes the output pixel-perfect instead of roughly similar.

---

## Phase 0: Scaffold and tooling

### P0.1 Scaffold
```
Read CLAUDE.md, DESIGN.md and docs/SPEC.md fully.
Scaffold the project exactly as SPEC §1 describes: Next.js App Router + TS strict + Tailwind v4 + pnpm, with the src/ layout from CLAUDE.md.
Install: prisma, @prisma/client, @prisma/adapter-neon, @neondatabase/serverless, embla-carousel-react, embla-carousel-autoplay, lucide-react, zod, zustand, tsx, @playwright/test, vitest.
Add the package.json scripts listed in CLAUDE.md. Create .env.example.
Set up the Roboto font with next/font (DESIGN.md §3) and paste the full @theme block from DESIGN.md §2 into globals.css.
Create src/lib/format.ts with formatINR() (Indian grouping) and discountPct(), plus Vitest tests.
Stop and show me the file tree.
```

### P0.2 Compare tool
```
Build /dev/compare (only when NODE_ENV=development) as SPEC §8 describes.
Query params: ref (file in docs/design, served via a dev-only route handler that streams the file), section (matches a data-section attribute).
UI: fixed toolbar with opacity slider (0–100), "difference" blend toggle, x/y nudge inputs, and a width switch (1440/1280/1024/768/390) that renders the home page in an iframe at that width.
Add data-section="<kebab-name>" to every home section root from now on.
```

---

## Phase 1: Database and seed

### P1.1 Schema
```
Create prisma/schema.prisma exactly as docs/SPEC.md §3 specifies. Create src/lib/prisma.ts as a singleton using the Neon driver adapter (check the current Prisma docs for the adapter API).
Run prisma format and validate. Create the first migration.
```

### P1.2 Seed (the big one: no placeholders)
```
Write the seed in prisma/seed/ following docs/SPEC.md §5 exactly.
- data/categories.ts: the full tree from §5.2 with railOrder, showcaseOrder and isNew.
- data/brands.ts: the 24 brands from §5.3 with partner flags.
- data/products/*.ts: one file per top category, ≥12 products each (140 total), following the naming, pricing, SKU, HSN, specs, tiers and rating rules in §5.4. Use realistic Indian-market models and prices. Mark 14 as bestsellers (spread across categories), 12 as featured and 30 as is24hr.
- data/reviews.ts, cities.ts (15 cities × 10 categories with startingFrom = min price in that category), banners.ts, certificates.ts, popularSearches.ts (16 groups modelled on the Moglix popular searches but for tools).
- Image paths follow §5.5. Create scripts/images-check.ts and the images:check script.
Make the seed idempotent (upserts). Run it against my Neon dev branch and print counts per table.
Never write "Lorem", "Sample", "Test", "Product 1" or similar.
```

---

## Phase 2: Global layout (shell)

### P2.1 Promo strip + header
```
Reference: docs/design/01-promo-strip.png and 02-header.png (fall back to docs/design/00-home-full.jpg, top 130px).
Before coding, list every measurement you can see: heights, gaps, font sizes, icon sizes, search width, button size.
Build layout/PromoStrip and layout/Header per DESIGN.md §5.1–5.2, with the sticky behaviour, the location pincode popover (client, zustand persist) and the cart badge from the zustand cart store.
Use theme tokens only. Verify at /dev/compare for 1440, then check 1024, 768 and 390.
```

### P2.2 Category rail + mega-menu
```
Reference: docs/design/03-category-rail.png.
Build layout/CategoryRail per DESIGN.md §5.3 using getRailCategories(). Icons come from Category.iconUrl. Add the hover mega-menu listing child categories, and a mobile horizontal scroll.
Compare at 1440.
```

### P2.3 Value props + footer + WhatsApp FAB
```
Reference: docs/design/14-value-props.png and 15-footer.png.
Build layout/ValueProps, layout/Footer and layout/WhatsAppFab per DESIGN.md §5.17–5.19. Put all of it in app/(store)/layout.tsx.
```

---

## Phase 3: Home sections (one prompt per section)

Use this template for each one. Swap in the bracketed values.
```
Section: [NAME] (DESIGN.md §[N]), component [PATH], data-section="[kebab]".
Reference: docs/design/[FILE].
1. Open the reference and write out the measurements you observe (sizes, gaps, radii, font sizes/weights, colours mapped to tokens via DESIGN.md §2).
2. If they differ from DESIGN.md, the reference wins: update DESIGN.md.
3. Build it as a Server Component fed by lib/queries/home.ts, with client islands only for interactivity.
4. Show it on the home page in the correct order (DESIGN.md §1).
5. Check it at /dev/compare at 1440, fix any differences over 1px, then check 1280/1024/768/390.
6. Report: what matched, what you changed, and remaining deltas.
```

Run it in this order:
| # | Section | DESIGN § | Ref |
|---|---|---|---|
| 3.1 | ProductCard + ProductCarousel + SectionHeader/ViewAllPill (primitives first) | 5.6, 5.7 | 07-bestsellers.png |
| 3.2 | HeroCarousel + tab bar | 5.4 | 04-hero.png |
| 3.3 | PromoBanners4 | 5.5 | 05-promo-banners.png |
| 3.4 | CitiesDelivery | 5.8 | 06-cities-delivery.png |
| 3.5 | Bestsellers | 5.6 | 07-bestsellers.png |
| 3.6 | ServiceBanners3 | 5.9 | 08-service-banners.png |
| 3.7 | CategoryShowcase (renders all 10 blocks) | 5.10 | 09-category-showcase.png |
| 3.8 | FeaturedArrivals | 5.11 | 10-featured-arrivals.png |
| 3.9 | Partners + Certifications | 5.12, 5.13 | ts-partners.png, ts-certifications.png |
| 3.10 | CustomerReviews | 5.14 | 11-customer-reviews.png |
| 3.11 | SeoContent (write the MDX copy too) | 5.15 | 12-seo-content.png |
| 3.12 | PopularSearches | 5.16 | 13-popular-searches.png |

### P3.13 Search suggest
```
Add the Postgres full-text index + pg_trgm (raw SQL migration) and /api/search/suggest (zod-validated, top 5 products / 3 categories / 3 brands). Wire it to the header search dropdown with keyboard navigation, a 150ms debounce and highlighted matches.
```

### P3.14 Home polish pass
```
Full-page pass at 1440: walk top to bottom comparing against docs/design/00-home-full.jpg. List every delta (spacing between sections, alignment, font weight). Fix them all.
Then: Lighthouse desktop + mobile, fix anything below budget (SPEC §7), make sure there's no CLS, and add JSON-LD.
```

---

## Phase 4: Catalogue pages *(needs PLP/PDP screenshots first)*
```
Reference: docs/design/20-plp.png, 21-plp-filters.png.
Build /c/[slug] (and reuse it for /search and /brands/[slug]) with the Moglix layout: breadcrumb, left filter sidebar (category tree, brand checkboxes with search, price range, rating, availability), results header with count + sort, a grid of ProductCard (4 per row at 1440 with the sidebar), and pagination. Store filters in URL search params and parse them server-side with zod.
```
```
Reference: docs/design/22-pdp.png, 23-pdp-specs.png.
Build /p/[slug]: gallery with thumbnails + zoom, a title/brand/SKU/rating block, a price block (price, MRP, % OFF, "Inclusive of all taxes"), a bulk price tiers table, qty stepper with MOQ, pincode check, Add to Cart / Buy Now, offers box, specs table, description, reviews with a rating histogram, and a "Similar Products" carousel. Add Product JSON-LD.
```

## Phase 5: Cart, checkout, auth, RFQ *(needs screenshots 30–33)*
```
Reference: docs/design/30-cart.png … 33-order-success.png.
Add the Cart, Order, User and Address models. Cart page with GST breakup (CGST/SGST vs IGST based on the pincode state relative to UP), GSTIN entry for business invoices, checkout (address → payment stub → success), /track-order, Auth.js login and the RFQ form (server action + zod, saved to the Rfq table).
```

## Phase 6: Hardening
```
Playwright e2e: home renders all sections, search → PDP → add to cart → checkout. Run visual screenshots for every data-section at 1440 and 390. Write error.tsx/not-found.tsx in the Moglix style, and a 404 page with a search box. Deploy to Vercel with Neon main branch envs.
```

---

## Prompting tips that keep it pixel-perfect
- **Give it one section per prompt.** Asking for the whole page at once is where fidelity drops.
- **Attach the screenshot in the chat as well** as keeping it in `docs/design/`. Claude Code reads it more carefully when it's attached to the prompt.
- **Ask for measurements before code**, every time (step 1 of the template).
- When something is off, be specific: *"Card is 6px taller than the reference; the price row has extra margin. Fix to match DESIGN.md §5.6."*
- After each section, run `/dev/compare` with the difference blend. Edges that line up turn dark.