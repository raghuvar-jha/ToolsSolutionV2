# CLAUDE.md — Tools Solutions Storefront

You are building **Tools Solutions** (toolssolutions.in, Noida), a B2B/B2C industrial tools e-commerce site.

- **Layout, structure, typography, spacing and component shapes** copy **Moglix.com** 1:1.
- **Colours, logo and brand voice** come from the **Tools Solutions** theme (navy → royal blue).

Read these files before every task:
1. `DESIGN.md`: design tokens and section-by-section specs. This is the source of truth for anything visual.
2. `docs/SPEC.md`: stack, routes, data model, seed data, APIs.
3. `docs/design/**`: reference screenshots. **Look at the matching image before you build or change any section.**
4. `docs/PROMPTS.md`: the phase plan. Do only the phase you were asked to do.

---

## Golden rules

1. **Pixel-perfect means the reference image wins.** If DESIGN.md and a screenshot in `docs/design/` disagree, follow the screenshot and update DESIGN.md in the same change.
2. **Never use placeholders.** No "Lorem ipsum", no "Product 1", no grey boxes, no `via.placeholder.com`. Every product, brand, review, city and banner comes from the database seed (`prisma/seed/`) with realistic Indian B2B tools data: ₹ prices, GST-inclusive MRP, real-sounding SKUs and specs.
3. **Every colour comes from a token.** Do not write raw hex in components. Use the Tailwind theme tokens defined in `src/app/globals.css` (`@theme`). Moglix red, `#d9232d`, must never appear anywhere. Map it to `brand` tokens as DESIGN.md §2 describes.
4. **Use one font family**, the Moglix font defined in DESIGN.md §3, loaded with `next/font`. Do not add a second family.
5. **Desktop reference width is 1440px.** Build at 1440 first, then 1280, 1024, 768 and 390. Never let the page scroll horizontally.
6. **Server Components by default.** Add `"use client"` only for carousels, the cart, the search box, the location picker and other interactive parts.
7. **Every component in `src/components/sections/*` maps to exactly one section in DESIGN.md** and keeps that section's name (for example, `CategoryRail.tsx` or `CitiesDelivery.tsx`).

## Stack (see docs/SPEC.md for versions and details)
Next.js App Router · TypeScript (strict) · Tailwind CSS v4 · Prisma ORM · Neon Postgres (serverless driver adapter) · embla-carousel-react · lucide-react · zod · zustand (cart) · Playwright (visual checks)

## Commands
```bash
pnpm dev                 # local dev
pnpm build && pnpm start
pnpm lint && pnpm typecheck
pnpm db:push             # prisma db push (dev)
pnpm db:migrate          # prisma migrate dev
pnpm db:seed             # tsx prisma/seed/index.ts
pnpm db:reset            # drop, migrate and seed
pnpm test:e2e            # playwright e2e: home sections, search → PDP → cart → checkout, 404
pnpm test:visual         # playwright screenshots of every data-section at 1440 + 390 → tests/visual/__out__
pnpm db:deploy           # prisma migrate deploy (run against Neon main before a deploy that needs it)
```

## Folder layout
```
src/
  app/
    (store)/            page.tsx (home), c/[slug], p/[slug], search, cart, brands/[slug]
    dev/compare/        overlay tool: reference image vs live section (dev only)
    api/                route handlers (search suggest, cart, rfq)
    globals.css         Tailwind v4 @theme tokens
  components/
    layout/             PromoStrip, Header, CategoryRail, Footer, ValueProps
    sections/           one file per home section (see DESIGN.md §6)
    errors/             404 + error views and their illustration (DESIGN.md §11)
    listing/            PLP / brand store / search layout (DESIGN.md §8)
    product/            ProductCard, RatingBadge, Price, ProductCarousel, PDP parts (DESIGN.md §9)
    ui/                 Button, Chip, SectionHeader, ViewAllPill, CarouselArrow
  lib/                  prisma.ts, queries/*.ts, format.ts (₹ formatting), seo.ts
prisma/
  schema.prisma
  seed/                 index.ts + data/*.ts (categories, brands, products, reviews, banners, cities)
public/images/          banners/, products/, brands/, categories/, icons/
docs/design/            reference screenshots (see docs/design/README.md)
```

## Coding conventions
- Format money only through `formatINR()` in `lib/format.ts`: `₹1,299` with Indian grouping (`₹1,00,000`) and no decimals unless they are non-zero.
- Calculate discount % as `Math.round((mrp - price) / mrp * 100)` and display it as `69% OFF`.
- Use `next/image` for every image, always with explicit `width`/`height` or `fill` + `sizes`. Product images use `object-contain` on white.
- Clamp product titles to 2 lines with `line-clamp-2`. Never truncate in JavaScript.
- Carousels use Embla with `align: "start"`, `containScroll: "trimSnaps"`, and arrows only on desktop (DESIGN.md §5.6).
- Data access goes in `lib/queries/*`. Components never import `prisma` directly.
- Cache home queries with `"use cache"` + `cacheLife({ revalidate: 3600 })` + `cacheTag("home")` (Cache Components is on; `unstable_cache` is superseded in Next 16).
- Every home section's root element (layout and section components, DESIGN.md §1) carries `data-section="<kebab-name>"`, the kebab-case of its component name: `HeroCarousel` → `hero-carousel`, `PromoBanners4` → `promo-banners-4`, `Bestsellers` → `bestsellers`. `/dev/compare?section=` and `pnpm test:visual` locate sections by it.
- Accessibility: every icon-only button gets an `aria-label`, images get meaningful `alt`, and focus rings use `ring-brand-500`.

## Definition of done for any UI task
- [ ] Opened the matching reference screenshot in `docs/design/` and compared it at 1440px with `/dev/compare`
- [ ] Spacing, font sizes, weights, radii and card dimensions match DESIGN.md within ±1px
- [ ] Only theme tokens are used, with no raw hex and no Moglix red
- [ ] Real seeded data renders, with no placeholders
- [ ] Checked responsive layout at 1280 / 1024 / 768 / 390
- [ ] `pnpm lint && pnpm typecheck && pnpm build` pass
- [ ] No hydration warnings, no layout shift (CLS < 0.05), and Lighthouse performance ≥ 90 on home

## Don'ts
- Don't install a UI kit (shadcn, MUI, Chakra), because it fights pixel-perfect work. Build the small primitives in `components/ui`.
- Don't invent sections that aren't in DESIGN.md.
- Don't change the token palette without updating DESIGN.md §2.
- Don't commit `.env*`.