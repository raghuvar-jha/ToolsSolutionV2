# SPEC.md — Technical Specification

## 1. Stack
| Concern | Choice | Notes |
|---|---|---|
| Framework | Next.js (latest stable, App Router, RSC) | `create-next-app --ts --tailwind --eslint --app --src-dir --import-alias "@/*"` |
| Language | TypeScript, `strict: true`, `noUncheckedIndexedAccess: true` | |
| Styling | Tailwind CSS v4 (`@theme` tokens in `globals.css`) | No UI kit |
| DB | Neon Postgres | One branch for `main`, one for `dev` |
| ORM | Prisma + `@prisma/adapter-neon` + `@neondatabase/serverless` | Pooled URL for the app, direct URL for migrations |
| Carousels | `embla-carousel-react` + `embla-carousel-autoplay` | |
| Icons | `lucide-react` | |
| Validation | `zod` | All route handlers and server actions |
| Client state | `zustand` (cart, location) with `persist` | Sync to the DB cart once logged in (Phase 5) |
| Auth (Phase 5) | Auth.js (NextAuth v5) with phone OTP / email magic link | |
| Search | Postgres full-text (`tsvector` on name + brand + sku) + `pg_trgm` for suggest. `Product.searchVector` (name A, brand B, SKU C, `simple` config) is kept by triggers on Product and Brand. It has GIN and trigram indexes on product name and SKU, category name and brand name (migration `20261130140000_search_fts_trgm`, mirrored in `schema.prisma`). Queries: `lib/queries/search.ts` | Upgrade to Meilisearch later if needed |
| Images | `next/image`, local `/public/images` | |
| Testing | Playwright (visual + e2e), Vitest (utils) | |
| Hosting | Vercel + Neon | |
| Package manager | pnpm | |

### Environment (`.env.example`)
```
DATABASE_URL="postgresql://...-pooler.../neondb?sslmode=require"      # app (pooled)
DIRECT_URL="postgresql://.../neondb?sslmode=require"                  # migrations
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_WHATSAPP_NUMBER="91XXXXXXXXXX"
AUTH_SECRET="..."              # signs session JWTs and OTP hashes
SMS_PROVIDER=""                # "msg91" + MSG91_AUTH_KEY + MSG91_OTP_TEMPLATE_ID to send OTP SMS
PAYMENTS_TEST_MODE=""          # "1" = offer the stub online payment in a production build (staging)
```

### `src/lib/prisma.ts`
Use a singleton `PrismaClient` with the Neon adapter (`new PrismaNeon({ connectionString: process.env.DATABASE_URL })`) and cache it on `globalThis` in dev. Follow the current Prisma docs for the exact adapter API, because it has changed between major versions.

## 2. Routes
| Route | Type | Purpose | Phase |
|---|---|---|---|
| `/` | RSC, ISR 3600 | Home (DESIGN.md §1) | 1–3 |
| `/c/[slug]` | RSC | Category listing: filters (brand, price, rating, availability), sort, pagination of 24 | 4 |
| `/p/[slug]` | RSC + client islands | Product detail: gallery, price block, bulk tier pricing, specs table, reviews, similar products | 4 |
| `/brands/[slug]` | RSC | Brand store | 4 |
| `/search?q=` | RSC | Search results (same layout as category) | 4 |
| `/cart` | client | Cart, GST breakup, pincode serviceability | 5 |
| `/checkout` | client | Address → payment (stub) → confirmation | 5 |
| `/track-order` | RSC | Order lookup | 5 |
| `/rfq` | server action | "Bulk Orders? Get Custom Quotes" form | 5 |
| `/dev/compare` | dev only | Reference overlay tool | 0 |
| `/api/search/suggest` | GET | Top 5 products + 3 categories + 3 brands | 3 |

> PLP, PDP, cart and checkout need **their own Moglix reference screenshots** in `docs/design/` before Phase 4/5 (see `docs/design/README.md`).

## 3. Data model (`prisma/schema.prisma`)
```prisma
generator client {
  provider        = "prisma-client-js"
  previewFeatures = ["driverAdapters", "fullTextSearchPostgres"]
}
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Category {
  id          String     @id @default(cuid())
  slug        String     @unique
  name        String
  iconUrl     String?    // category rail icon
  imageUrl    String?    // tile / city card image
  parentId    String?
  parent      Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children    Category[] @relation("CategoryTree")
  railOrder   Int?       // position in CategoryRail (null = not in rail)
  showcaseOrder Int?     // position of CategoryShowcase block on home (null = none)
  isNew       Boolean    @default(false)
  products    Product[]
  brands      CategoryBrand[]
  cityLinks   CityCategory[]
  seoText     String?
  @@index([parentId])
}

model Brand {
  id        String   @id @default(cuid())
  slug      String   @unique
  name      String
  logoUrl   String
  isPartner Boolean  @default(false)   // Partners section
  products  Product[]
  categories CategoryBrand[]
}

model CategoryBrand {           // "Top Brands & Related Categories" (4 per showcase)
  categoryId String
  brandId    String
  position   Int
  category   Category @relation(fields: [categoryId], references: [id])
  brand      Brand    @relation(fields: [brandId], references: [id])
  @@id([categoryId, brandId])
}

model Product {
  id           String   @id @default(cuid())
  slug         String   @unique
  sku          String   @unique          // e.g. TS-ANC-HSS-22X50
  name         String                     // full Moglix-style long name
  shortDescription String
  description  String
  price        Int                        // INR, GST inclusive, whole rupees
  mrp          Int
  gstRate      Int      @default(18)
  stock        Int
  moq          Int      @default(1)
  unit         String   @default("Piece") // Piece, Pack of 10, Set, Box
  hsnCode      String
  warrantyMonths Int?
  ratingAvg    Decimal  @db.Decimal(2,1) @default(0)
  ratingCount  Int      @default(0)
  isBestseller Boolean  @default(false)
  isFeatured   Boolean  @default(false)  // Featured Arrivals
  is24hr       Boolean  @default(false)
  categoryId   String
  brandId      String
  category     Category @relation(fields: [categoryId], references: [id])
  brand        Brand    @relation(fields: [brandId], references: [id])
  images       ProductImage[]
  specs        ProductSpec[]
  priceTiers   PriceTier[]
  reviews      Review[]
  createdAt    DateTime @default(now())
  @@index([categoryId]) @@index([brandId]) @@index([isBestseller]) @@index([isFeatured])
}

model ProductImage { id String @id @default(cuid()); productId String; url String; alt String; position Int
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade) }

model ProductSpec  { id String @id @default(cuid()); productId String; label String; value String; position Int
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade) }

model PriceTier    { id String @id @default(cuid()); productId String; minQty Int; price Int
  product Product @relation(fields: [productId], references: [id], onDelete: Cascade) }

model Review {
  id        String   @id @default(cuid())
  productId String?
  product   Product? @relation(fields: [productId], references: [id])
  author    String
  city      String?
  company   String?
  rating    Int
  title     String?
  body      String
  tag       String?          // "Fast Delivery" | "Genuine Product" | "Great Value" | "Bulk Ready"
  isFeatured Boolean @default(false)   // home CustomerReviews
  createdAt DateTime @default(now())
}

model City {
  id       String @id @default(cuid())
  slug     String @unique
  name     String
  position Int
  categories CityCategory[]
}

model CityCategory {
  cityId     String
  categoryId String
  startingFrom Int
  position   Int
  city     City     @relation(fields: [cityId], references: [id])
  category Category @relation(fields: [categoryId], references: [id])
  @@id([cityId, categoryId])
}

enum BannerSlot { HERO PROMO4 SERVICE3 }
model Banner {
  id        String     @id @default(cuid())
  slot      BannerSlot
  title     String         // tab title for HERO e.g. "BLACK FRIDAY SALE"
  subtitle  String?        // tab subtitle e.g. "Upto ₹4000 OFF"
  imageUrl  String
  mobileImageUrl String?
  href      String
  ctaLabel  String?        // SERVICE3 button text e.g. "Track Now"
  position  Int
  isActive  Boolean @default(true)
}

model Certificate { id String @id @default(cuid()); title String; issuer String; imageUrl String; validFrom DateTime; validTo DateTime; position Int }

model PopularSearchGroup { id String @id @default(cuid()); label String; position Int; links PopularSearchLink[] }
model PopularSearchLink  { id String @id @default(cuid()); groupId String; label String; href String; position Int
  group PopularSearchGroup @relation(fields: [groupId], references: [id], onDelete: Cascade) }

model Rfq { id String @id @default(cuid()); name String; company String?; phone String; email String?; gstin String?; message String; createdAt DateTime @default(now()) }
```
Phase 5 adds `User` (phone login), `OtpCode`, `Address`, `Cart`/`CartItem` (the signed-in user's server copy of the cart), and `Order`/`OrderItem`/`OrderEvent` with enums `OrderStatus`, `PaymentMethod` (COD, ONLINE_TEST), `PaymentStatus` and `SupplyType` (INTRA/INTER). Order money is in **paise**, and the order keeps snapshots of the address and lines. See `prisma/schema.prisma` and migration `20261130174136_accounts_cart_orders`.

### Phase 5 behaviour
- **Auth** (`src/auth.ts`, Auth.js v5 `next-auth@5.0.0-beta.32`): mobile + OTP via a Credentials provider (`phone-otp`), with JWT sessions (30 days).
  - OTPs (`lib/otp.ts`): 6 digits, valid 10 minutes, at most one per 30 s and five an hour per number, five wrong tries burn the code. Only an HMAC (keyed by `AUTH_SECRET`) is stored.
  - Delivery (`lib/sms.ts`): MSG91 when `SMS_PROVIDER=msg91`. Otherwise dev logs the code to the server console and production refuses.
  - The header reads the session on the client (`SessionProvider`), so pages keep their static shell.
- **Cart**: the zustand cart (localStorage) stays the client source of truth.
  - `/api/cart/products` returns live prices, tiers, stock and MOQ.
  - Signed in, `CartSync` merges the DB cart on login (larger quantity wins) and writes changes back after 600 ms.
- **Orders** (`lib/actions/checkout.ts`): re-priced from the DB, with MOQ and stock checked. Stock is decremented only while available, GST is split by the address state (DESIGN.md §10.7), the server cart is cleared, and `revalidateTag("catalog", "max")` runs afterwards. Order numbers look like `TS-YYMMDD-XXXXX` (IST date).
- **Track order**: order number + a mobile on the order (delivery or account). A miss gives one generic message.
- **RFQ**: server action + zod → `Rfq`, with a honeypot field.

## 4. Home data queries (`src/lib/queries/home.ts`)
One cached function per section, each starting with `"use cache"`, `cacheLife({ revalidate: 3600 })` and `cacheTag("home")` (Next 16 Cache Components; replaces `unstable_cache`):
`getRailCategories()`, `getBanners(slot)`, `getCitiesWithCategories()`, `getBestsellers(14)`, `getShowcaseBlocks()` (category + 4 brands + 4 child categories + 12 products), `getFeatured(12)`, `getPartners()`, `getCertificates()`, `getFeaturedReviews(8)`, `getPopularSearches()`.
Fetch them in parallel with `Promise.all` in `app/(store)/page.tsx`.

## 5. Seed data (demo but realistic, never placeholders)

Seed is split by entity in `prisma/seed/data/*.ts` and is idempotent (upsert by slug/sku).

### 5.1 Volumes
| Entity | Count |
|---|---|
| Top categories | 10 (with railOrder and showcaseOrder) |
| Sub-categories | 4–8 per top category (45–55; currently 55) |
| Brands | 24 |
| Products | **≥ 12 per top category, 148 total**, each with 1 transparent photo, 6–10 specs and 2–3 price tiers. The catalogue is the client's own listing (toolssolutions.in / its IndiaMART store: Magicut annular and broach cutters, Addison drills, reamers, taps, milling cutters and tool bits, Bosch GSB 600 / GWS 600, Taparia and Jhalani kits, P-Tech clamps, socket screws) plus similar products to fill the other categories |
| Reviews | 3–8 per bestseller product + 10 featured home reviews |
| Cities | 15: Delhi-NCR, Noida, Gurugram, Bengaluru, Chennai, Mumbai, Pune, Ahmedabad, Hyderabad, Kolkata, Lucknow, Jaipur, Chandigarh, Indore, Coimbatore |
| City categories | 10 per city |
| Banners | 3 HERO (client-supplied artwork), 4 PROMO4, 3 SERVICE3 |
| Certificates | 3 (Magicut Dealer ×2, XPS Dealer) |
| Popular search groups | 16, 6–8 links each |

### 5.2 Category tree
- **Cutting & Drilling**: Annular Cutters, TCT Hole Saws, HSS Drill Bits, Core Cutters, Taps & Dies, Reamers, Milling Cutters, Tool Bits & Holders
- **Power Tools**: Drills, Angle Grinders, Impact Drivers, Rotary Hammers, Cordless Combo Kits, Circular Saws
- **Measuring & Inspection**: Micrometers, Vernier Calipers, Dial Indicators, Height Gauges, Measuring Tapes, Laser Distance Meters
- **Hand Tools**: Spanners & Wrenches, Pliers, Screwdrivers, Socket Sets, Hammers, Tool Kits, Saws & Blades
- **Safety Supplies**: Safety Shoes, Safety Helmets, Safety Gloves, Safety Goggles, Respiratory Masks
- **Clamping & Workholding**: Bench Vices, Drill Machine Vices, C-Clamps, Toggle Clamps, Magnetic Bases, Clamping Studs & T-Bolts, Socket Screws & Fasteners
- **Abrasives**: Cutting Wheels, Grinding Wheels, Flap Discs, Sanding Belts
- **Welding**: Welding Machines, Electrodes, Welding Helmets, Welding Accessories
- **Electricals**: House Wires, Extension Boards, MCBs, Batteries
- **Pneumatics**: Air Compressors, Air Impact Wrenches, Spray Guns, Pneumatic Fittings

### 5.3 Brands
Bosch, Dewalt, Makita, Stanley, Addison, Magicut, KPT, XPS, Insize, Mitutoyo, LPS, Taparia, P-Tech, Jhalani, Karam, Udyogi, 3M, Unbrako, Norton, Cumi, Ador, Esab, Polycab, Ingco. (Addison, LPS, P-Tech and Unbrako are brands the client distributes.)
Partners (`isPartner`): Bosch, Magicut, KPT, XPS, Insize, Dewalt.

### 5.4 Product naming and pricing rules
- **Name pattern (Moglix-long):** `{Brand} {Model} {Key spec} {Product type} {Pack}`. Examples:
  - `Magicut TSS-12X35 12mm x 35mm TCT Annular Cutter, Weldon Shank`
  - `Addison HSS Parallel Shank Drill Set 1-13mm, 25 Pcs`
  - `Bosch GSB 600 600W 13mm Impact Drill Kit`
  - `Bosch GWS 600 670W 100mm Angle Grinder`
  - `Unbrako M8 x 25mm Socket Head Cap Screw, 12.9 Grade, Box of 100`
  - `Karam FS 61 Steel Toe Safety Shoes, Black`
- **Price:** realistic Indian street prices (₹149 – ₹48,999). `mrp = price / (1 - d)` with discount `d` between 8% and 69%, rounded to end in 9 or 0.
- **Price tiers:** qty 10 → −4%, qty 50 → −8%, qty 100 → −12%.
- **Ratings:** 3.9–5.0, counts 1–240. Bestsellers ≥ 4.3.
- **SKU:** `TS-{CAT3}-{BRAND3}-{SPEC}`, unique.
- **HSN:** real HSN per type (8207 drill/cutter tools, 8467 power tools, 9017 measuring, 6403 safety shoes, 8515 welding, 8544 wires, 8204 spanners).
- **Specs:** real attribute names for the type (e.g. annular cutter: Diameter, Depth of Cut, Shank Type, Material, Coating, Compatible Machine, Pack Size).
- **Reviews:** Indian names, 1–3 sentences, B2B-flavoured ("Ordered 40 pcs for our fabrication unit in Manesar…").

### 5.5 Images (no placeholders)
Use them in this order of preference:
1. **Client photos.** The client's own listing photos live in `scripts/art/ts-photos/` and are cut out to `public/images/products/ts/{key}.webp`; a product uses one through `img: "{key}"` in its seed entry.
2. **Manufacturer press images** that the client is an authorised dealer for (Magicut, KPT, XPS, Bosch). Use only with the client's confirmation.
3. **Generated product renders** (AI image tool, white background, studio lighting) for any gaps, stored locally. Never hot-link.
The seed must reference only files that exist. Add a `pnpm images:check` script that fails if any `imageUrl` in the seed is missing on disk.
- `pnpm images:prompts [--all|--group=…|--missing]` prints every image's size, format, style reference and design prompt from the seed and writes `docs/IMAGE-PROMPTS.md` + `docs/image-prompts.json`.
- `pnpm images:import <folder> [--dry-run] [--force]` converts files named after their target (`annular-cutter.png`, `power-pixel.png`, `bosch.svg`…) to the exact size/format and writes them into `public/images/`.
- `pnpm images:icons` renders the 12 category rail icons from `scripts/art/category-icons.ts` (original SVG art, Moglix rail style) to 96×96 WebP.
- **Product photos are transparent** 800×800 WebP cut-outs (alpha channel, product trimmed and centred with a 7% margin), made by `pnpm images:cutout` (`scripts/images-cutout.py`, rembg; set `TS_REMBG_PYTHON` to a virtualenv with `rembg[cpu]` and `pillow`). Sources: `scripts/art/ts-photos/` → `/images/products/ts/`, and the cached Commons originals listed in `scripts/art/product-photos.json` → `/images/products/shared/`.
- **Shared product photos** (`prisma/seed/data/products/shared-images.ts`, `/images/products/shared/{key}.webp`): one photo per sub-category (or sub-category group), used by products that have no client photo of their own. `pnpm db:seed` prunes products, categories, brands, banners and certificates no longer in the seed (it refuses to delete a product that is on an order).
- Categories need only **10 images** (`/images/categories/{top}.webp`); sub-category tiles reuse the photo of their first product.
- `pnpm db:seed` writes an image path (brand logo, category icon / image) only when the file exists in `public/`, otherwise `null`, so the site never requests a missing file (Next logs those as "internal image response failed"). Re-run the seed after adding images. `Brand.logoUrl` is nullable for this (migration `brand_logo_optional`).
- `pnpm images:photos` downloads the Commons originals (commercial-use licences only; cached in `node_modules/.cache/ts-photos`), builds the category and banner images from them and writes `docs/IMAGE-CREDITS.md`; it no longer writes product files (run `pnpm images:cutout` after it). Banner and category squares are filled: near-square photos are cropped to the frame, long tools are shown whole over a blurred copy of the photo. Category rail icons are drawn (`pnpm images:icons`).
- Never download from Moglix. Brand logos and dealer certificates are the real files only, never generated.

## 6. Content
`src/content/seo-home.mdx`: about 700 words of original copy that mirrors the Moglix SEO block structure (intro, top-selling categories with bold leads, brands, offers and coupons: GST invoice, bulk pricing, RFQ, payment options, why buy from Tools Solutions, app/WhatsApp). Mention Noida, pan-India delivery, the authorised-dealer status and GST invoicing.

## 7. Performance and SEO
- LCP image = first hero slide, `priority`, `fetchPriority="high"`, preloaded.
- Lazy-load everything below Bestsellers. Category showcase blocks render server-side, with carousels hydrating on visibility.
- JSON-LD: `Organization` + `WebSite` (SearchAction) on home, `Product` + `AggregateRating` + `Offer` on PDP, `BreadcrumbList` on PLP/PDP.
- `generateMetadata` on all dynamic routes, plus `sitemap.ts` and `robots.ts`.
- Budgets: home JS ≤ 170KB gz, Lighthouse perf ≥ 90 / a11y ≥ 95 on desktop.
- Status (2026-11-30, `next start`, Lighthouse 12):
  - Desktop: perf 100 / a11y 100 / BP 96 / SEO 100, CLS 0.
  - Mobile: perf 93 / a11y 100, CLS 0.
  - Home JS: 164 KiB gz.
  - BP 96 is only the 404s for image files not yet in `public/` (`pnpm images:check`).
- How it's done:
  - First hero slide preloaded per breakpoint (`HeroSlide`, `react-dom` `preload` with `media`).
  - Product and review carousels keep Embla `active: false` until they are within 300px of the viewport (`useNearViewport`).
  - zod for the pincode popover loads on demand (`lib/pincode-schema.ts`).
  - JSON-LD in `lib/seo.ts`; `metadataBase` comes from `site.url` (`NEXT_PUBLIC_SITE_URL`, falling back to https://toolssolutions.in).
- Don't wrap home sections in `<Suspense>`: React 19 outlines large completed boundaries to the end of the HTML, so the page is briefly short and the footer jumps (measured CLS 0.022 at 390px).

## 8. Visual QA workflow
1. Reference screenshots live in `docs/design/` (1440 wide, DPR 1).
2. `/dev/compare?ref=07-bestsellers.png&section=bestsellers` renders the live section with the reference absolutely positioned on top, with an opacity slider, a difference blend toggle and an x/y nudge.
3. `pnpm test:visual` uses Playwright to screenshot each `[data-section]` on every storefront page (home, PLP, search, brand, PDP, login, track order, RFQ, 404, cart) at **1440 and 390**, plus a full page per route, into `tests/visual/__out__/<width>/<page>/`. Open `tests/visual/__out__/index.html` for a contact sheet that sets each 1440 capture beside its `docs/design` reference. A pixel diff isn't used because the colours intentionally differ.
4. `pnpm test:e2e` (Playwright, 1440): every DESIGN.md §1 home section renders in order (sections not built yet are listed as `fixme`), no hydration errors, no horizontal scroll at 390; header search → `/search` → PDP → add to cart → cart → login gate → checkout (new address, COD) → order confirmation, with the stored order checked for the UP CGST/SGST split; and the 404 (status, chrome, search box, trending categories).
   - Login uses an OTP the test writes itself (same HMAC as `lib/otp.ts`, so it needs `AUTH_SECRET`) and signs in through the Auth.js credentials endpoint, because production builds never log OTPs. A random test mobile is used per run, and `afterAll` restores stock and deletes the order, user and OTP rows.
   - Both suites build and start a production server on port 3100 (`PW_SKIP_BUILD=1` reuses the last build). Set `PW_BASE_URL` to run them against a deployment instead. Run them against the Neon `dev` branch, not `main`.

## 9. Deployment (Vercel + Neon `main`)
- `vercel.json` pins functions to **`sin1`** (Singapore), next to the Neon database (`ap-southeast-1`). `postinstall` runs `prisma generate`.
- Production env (Vercel → Settings → Environment Variables, *Production*): `DATABASE_URL` (Neon `main`, pooled) · `DIRECT_URL` (Neon `main`, direct) · `AUTH_SECRET` (new, not the dev one) · `NEXT_PUBLIC_SITE_URL` (`https://toolssolutions.in`) · `NEXT_PUBLIC_WHATSAPP_NUMBER` · `NEXT_PUBLIC_SUPPORT_EMAIL` · `SMS_PROVIDER=msg91` + `MSG91_AUTH_KEY` + `MSG91_OTP_TEMPLATE_ID` (without them production login refuses to send OTPs) · `ENABLE_EXPERIMENTAL_COREPACK=1` (so Vercel uses the `packageManager` pnpm). Leave `PAYMENTS_TEST_MODE` unset. Preview deployments use the Neon `dev` branch values.
- Schema changes reach `main` with `pnpm db:deploy` (`prisma migrate deploy`) run against `main`'s `DIRECT_URL` before the deploy that needs them; the build never migrates.