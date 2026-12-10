# DESIGN.md — Tools Solutions × Moglix layout

> **Structure, typography, spacing and component geometry follow Moglix.com.**
> **Colour and brand follow Tools Solutions.**
> All measurements are CSS px at a **1440px** viewport. They were taken from the full-page Moglix reference (`docs/design/00-home-full.jpg`). When a tighter per-section screenshot lands in `docs/design/`, re-measure from it and update this file.

---

## 1. Page skeleton (home, top to bottom)

| # | Section | Component | Background | Ref image |
|---|---|---|---|---|
| 1 | Business promo strip | `layout/PromoStrip` | brand gradient | `01-promo-strip.png` |
| 2 | Header | `layout/Header` | white | `02-header.png` |
| 3 | Category icon rail | `layout/CategoryRail` | white + bottom shadow | `03-category-rail.png` |
| 4 | Hero carousel + tab bar | `sections/HeroCarousel` | `surface-muted` band | `04-hero.png` (+ tab bar from `00-home-full.png`) |
| 5 | 4-up promo banners | `sections/PromoBanners4` | `surface-muted` band | `05-promo-banners.png` |
| 6 | Cities with 24 Hours Delivery | `sections/CitiesDelivery` | `brand-900` panel | `06-cities-delivery.png` |
| 7 | Bestsellers | `sections/Bestsellers` | white | `07-bestsellers.png` |
| 8 | 3-up service banners | `sections/ServiceBanners3` | white | `08-service-banners.png` |
| 9 | Category showcase × N | `sections/CategoryShowcase` | white + `surface-muted` box | `09-category-showcase.png` |
| 10 | Featured Arrivals | `sections/FeaturedArrivals` | white + `surface-muted` box | `10-featured-arrivals.png` |
| 11 | Our Partners *(client)* | `sections/Partners` | white | `ts-partners.png` |
| 12 | Customer Reviews | `sections/CustomerReviews` | white → `brand-50` gradient | `11-customer-reviews.png` |
| 13 | Certifications *(client)* | `sections/Certifications` | `brand-800` block | `ts-certifications.png` |
| 14 | SEO content | `sections/SeoContent` | white, grey top divider | `12-seo-content.png` |
| 15 | Popular searches | `sections/PopularSearches` | white, grey top divider | `13-popular-searches.png` |
| 16 | Value props | `layout/ValueProps` | white, grey top divider | `13-footer.png` (top) + `00-home-full.png` |
| 17 | Footer links + bottom bar | `layout/Footer` | white | `13-footer.png` |
| — | Floating WhatsApp button | `layout/WhatsAppFab` | `success` | from TS ref |

Category showcase order (#9), one block per top category: **Cutting & Drilling → Power Tools → Measuring & Inspection → Hand Tools → Safety → Clamping & Workholding → Abrasives → Welding → Electricals → Pneumatics**.

---

## 2. Colour tokens (Tools Solutions theme)

Sampled from the Tools Solutions reference. Define them once in `src/app/globals.css`:

```css
@import "tailwindcss";

@theme {
  /* Brand — navy → royal blue */
  --color-brand-950: #0b1437;
  --color-brand-900: #162456;   /* active pills, dark panels, footer logo bg */
  --color-brand-800: #1c398e;   /* certifications block, strong headings accent */
  --color-brand-700: #1e40af;
  --color-brand-600: #2563eb;   /* primary buttons, links, "Today's Deals" */
  --color-brand-500: #2a7af7;   /* gradient end, focus ring */
  --color-brand-200: #bfdbfe;
  --color-brand-100: #dbeafe;
  --color-brand-50:  #eff6ff;   /* VIEW ALL pill bg, active chip bg */

  /* Semantic */
  --color-success:    #008236;  /* rating badge bg, % OFF, "Starting From", WhatsApp */
  --color-star:       #f97316;  /* review stars */
  --color-star-empty: #d1d5db;
  --color-tag-bg:     #f9eccd;  /* review tag chip (sampled, 11-customer-reviews.png) */
  --color-tag-fg:     #8d6302;  /* reference #e3a003 is 1.9:1 on tag-bg; darkened to 4.57:1 (WCAG AA) */
  --color-new-badge:  #facc15;

  /* Neutrals */
  --color-ink-900: #1f2937;     /* section titles */
  --color-ink-700: #374151;     /* body, product titles */
  --color-ink-600: #4b5563;
  --color-ink-500: #6b7280;     /* secondary text */
  --color-ink-400: #9ca3af;     /* MRP strike, review count */
  --color-line:    #e5e7eb;     /* borders, dividers */
  --color-line-strong: #c4c4c4; /* search input border (02-header.png) */
  --color-page:    #f4f5f8;     /* hero band bg */
  --color-surface-muted: #f0f2f7; /* category showcase container, 15px section divider bars, footer bottom bar */

  /* Category tile pastels (cycled per showcase block, replaces Moglix peach/sage) */
  --color-tile-1: #e3eeff;
  --color-tile-2: #e4f4ec;
  --color-tile-3: #fff2db;
  --color-tile-4: #ece8ff;
  --color-tile-5: #e2f3fb;
  --color-tile-6: #fde9ec;

  /* Font — see §3 */
  --font-sans: var(--font-roboto), system-ui, sans-serif;

  /* Breakpoints (§4): 2xl is the 1440 reference width, not Tailwind's default 1536 */
  --breakpoint-2xl: 90rem;

  /* Radii */
  --radius-xs: 2px;   /* rating badge */
  --radius-sm: 4px;   /* buttons, chips, inputs, pills */
  --radius-md: 8px;   /* cards, panels, banners */
  --radius-lg: 12px;  /* review cards, certification cards */

  /* Shadows */
  --shadow-card: 0 1px 4px rgb(16 24 40 / 0.06);
  --shadow-card-hover: 0 6px 18px rgb(16 24 40 / 0.12);
  --shadow-rail: 0 2px 6px rgb(16 24 40 / 0.06);
  --shadow-arrow: 0 2px 16px rgb(16 24 40 / 0.14);   /* 07-bestsellers.png: soft ~9px halo */
}

.bg-brand-gradient { background: linear-gradient(90deg, #162559 0%, #1c398e 45%, #2a7af7 100%); }
```

### Moglix → Tools Solutions colour map (apply this everywhere)
| Moglix | Use instead |
|---|---|
| Red `#d9232d` (search button, CTA, active tab underline, VIEW ALL text) | `brand-600` |
| Pink `#fde8ea` (VIEW ALL bg, active city chip bg) | `brand-50` |
| Black → red gradient (promo strip) | `.bg-brand-gradient` |
| Dark grey `#3b3b3b` (cities panel) | `brand-900` |
| Pink fade (reviews bg) | `white → brand-50` gradient |
| Green (rating, % OFF, "Starting From") | `success` (unchanged semantics) |
| Orange stars | `star` |
| Blue links in SEO text | `brand-600` |
| Peach/sage category tiles | `tile-1…6` |
| PDP blue ADD TO CART + red BUY NOW (22-pdp.png) | outlined `brand-600` ADD TO CART + filled `brand-600` BUY NOW (same pair as the ProductCard hover, §5.6) |
| Green review stars on the PDP (24-pdp-reviews.png) | `success` (home review cards keep `star`, §5.14) |
| Peach "Delivery Details" fade | `brand-50 → white` |

---

## 3. Typography

**Family: Roboto**, which is what the Moglix reference renders in. ⚠️ **VERIFY** before Phase 1: on moglix.com, open DevTools → inspect any product title → Computed → `font-family`. If it's different, change only the `next/font` import and `--font-sans`.

```ts
// src/app/layout.tsx
import { Roboto } from "next/font/google";
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-roboto", display: "swap" });
```

| Token | Size / line-height | Weight | Case | Colour | Used in |
|---|---|---|---|---|---|
| `section-title` | **18 / 24** | **700** | UPPERCASE | **ink-700** | BESTSELLERS, ELECTRICALS… (measured, 07-bestsellers.png) |
| `panel-title` | 18 / 26 | 500 | Title | white or ink-900 | Cities panel, Popular searches (CustomerReviews measures **700 ink-700**, §5.14) |
| `rail-label` | 13 / 17 | 500 | Title | ink-900 | category rail labels (2 lines max) |
| `nav` | 14 / 20 | 400 | Title | ink-700 | header actions |
| `card-title` | 14 / 20 | 400 | Title | ink-700 | product title, 2-line clamp |
| `price` | 18 / **20** | 500 | — | **ink-700** | ₹639 |
| `mrp` | 12 / 16 | 400 | — | **ink-500**, line-through | ₹2,100 |
| `discount` | 12 / 16 | **500** | UPPER | success | 69% OFF |
| `rating` | 11 / 11 | 500 | — | white on success | 4.7 ★ (star = filled lucide `Star` 8px; Roboto has no ★) |
| `meta` | **10** / 10 | 400 | — | **ink-500** | (76 Reviews) |
| `tile-title` | 14 / 20 | 500 | Title | **ink-700** | House Wires (09-category-showcase.png) |
| `tile-sub` | 12 / 16 | 400 | Title | **ink-700** | Explore Now (09-category-showcase.png) |
| `pill` | 14 / 20 | 500 | UPPER, **tracking 0.8px** | brand-600 | VIEW ALL (text 65.4 wide in 09-category-showcase.png) |
| `chip` | 13 / 18 | 500 | Title | ink-700 | city chips |
| `seo-h` | 16 / 24 | 500 | Title | ink-900 | SEO headings |
| `seo-body` | 12 / 20 | 400 | — | ink-600 | SEO paragraphs, popular-search links |
| `footer-h` | 15 / 22 | 500 | Title | ink-900 | footer column headings |
| `footer-link` | 13 / 32 | 400 | Title | ink-600 | footer links |

---

## 4. Grid and spacing

- **Container:** `mx-auto w-full max-w-[1440px] px-4` (16px gutters). The Moglix content runs edge to edge with 16px side gutters.
- **Vertical rhythm between home sections:** 56px (`mt-14`) from the bottom of one section to the next section title.
- **Section header → content:** 20px.
- **Grey divider bars** (above SEO, Popular searches, Value props): full-bleed **15px** `bg-surface-muted` (measured 15.0 for all three in `00-home-full.png`, colour #efeff4).
- **Breakpoints:** `sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1440` (`--breakpoint-2xl: 90rem` in `@theme`; Tailwind's default 2xl is 1536).
- **Product carousel visible items:** 2xl 7 · xl 6 · lg 5 · md 4 · sm 2.5 (peek) · base 2.2 (peek).

---

## 5. Components

### 5.1 PromoStrip (40px)
Measured from `01-promo-strip.png` (2.2× capture, CSS px at 1440).
- Full-bleed `.bg-brand-gradient`, height 40, one row centred in the container.
- Left: white Tools Solutions wordmark (≈ 58×21 in the reference) + 6px + "Business" (14/500 white).
- 12px → middle: "Smart Procurement for Industry. Bulk Pricing. GST Invoices. Pan-India Delivery." (14/400 white, ellipsis when space runs out).
- 48px → button "Explore TS Business": white bg, `brand-700` text 14/500, **h 30, px 20**, radius-sm. Links to `/rfq`.
- Hidden below `md`.

### 5.2 Header (64px + 1px line, sticky, white)
Measured from `02-header.png`. x positions are at a 1440 viewport.
- Bottom edge **at rest**: 1px `line` border + `shadow-rail` (the reference shows both before scrolling). Sticky at `top: 0`; the promo strip scrolls away above it.
1. **Logo** box 110 wide, from x 16 (reference logo ink 84×24.5). The client's "TS" monogram (`LogoMark`, 28px, traced to a vector from the logo on its IndiaMART store, `currentColor`) + 5px gap + the TOOLS / SOLUTIONS wordmark: `brand-900` / `brand-600` on white, white / `brand-100` on the promo strip. The favicon is the same mark in `brand-900` on white.
2. **Location block** from x 142, 178 wide (the trailing space is the gap to search): `MapPin` 15px `brand-600` aligned to line 1 · 8px · line 1 "Location not set" / "Deliver to {pincode}" 12/500 ink-700 · line 2 "Select delivery location" / "{city}" **12/400 ink-700** + `ChevronRight` 16. Line-height 18 (baseline-to-baseline 18.2 in the reference). Clicking opens a pincode popover (zod-validated 6-digit PIN, persisted in the zustand location store).
3. **Search**: x 320 → 884, **`flex-1 max-w-[564px]`, h 40**. Input: 1px **`line-strong`** border, **radius-md** on the left, px 16, placeholder "Search Product, Category, Brand..." 14 **ink-500**. Button: 60×40 `brand-600`, radius-md on the right, white `Search` icon 20px.
4. **Actions** (`ml-auto`, items **50px** apart, icon 22 ink-700 + 12px + label 14/400): `CircleUser` "Login Now" (icon at x 981) · `Truck` "Track Order" (x 1130) · `ShoppingCart` "Cart" (x 1288) with a `brand-600` count badge (16px, 10/500 white) · 37px · `EllipsisVertical` 28 / stroke 2.5 (ink x 1396–1401), 11px from the container's right padding.
- Hover: text `brand-600`. Focus: `ring-2 ring-brand-500`.
- Responsive: **xl** as above · **lg** Track Order label hidden, items 24 apart · **md** icons only, items 20 apart · **< md** row 1 logo + cart + kebab (56px), row 2 full-width search, row 3 single-line location ("Deliver to 201301 · Noida ›"). The kebab menu carries Login and Track Order below `md`.
- **Full-page pass note:** `00-home-full.png` shows the search box at x 364→891 and the actions about 6px further right. In that capture Moglix's location block is wider (different text: its chevron is at x 297 vs 245 in `02-header.png`), and their search box follows that content. `02-header.png` is the tighter per-section reference and governs (search 320→884).
- **Search suggest** (`layout/SearchBox`, client island; ref `14-search-suggest.png`, captured at 1.8×, where Moglix's box is 803 wide):
  - **Panel:** directly under the form, **same width as the form** (564 at 1440, full width on mobile). White, radius-md bottom, `shadow-card-hover`, px **32**, pt **23**, pb 20, max-h `100dvh − 140` with scrolling.
  - **Headings:** **12/16 700 ink-400**: "Suggestions", "Relevant Categories", "Explore By Brands".
  - **Suggestions:** 9px below the heading, top 5 products. Rows are **39.4 tall**, with 1px `surface-muted` separators that span the content width. Name **13/20 ink-700**, truncated. Price on the right, `ink-400`, 15px before the "fill" icon (`SquareArrowUpLeft` 16, ink-400; its ink sits 4px inside the content edge). The icon is a mouse-only shortcut that copies the name into the box. The reference shows a result count where we show the price.
  - **Relevant Categories:** 13px gap, then heading, then 15px gap. Cards: 3 columns (1 below `sm`), gap 10, **h 48**, 1px `surface-muted` border, radius-md, pl 15. Each holds a 36px image (falls back to the parent category's icon) and a 13px name.
  - **Explore By Brands:** 19.5 below the cards, a 1px `surface-muted` rule, then 12.6, then heading, then 15. Pills: **h 40.5**, px 16, 1px `surface-muted`, radius-md, 14px ink-700, gap 10.
  - **Matches:** `<mark>` in **700 ink-900** on a transparent background (`highlightParts`). The active option gets `brand-50` (cards and pills also get a `brand-500` border).
  - **Behaviour:** at least 2 characters and a **150ms debounce**, with the previous request aborted. ↑/↓ move through products → categories → brands and wrap through the input. Enter opens the active option, or submits to `/search?q=` when none is active. Esc closes and keeps the text. Leaving the box (blur or an outside click) closes it.
  - **ARIA:** combobox pattern (`aria-activedescendant`, `listbox` with labelled `group`s), plus a polite live region announcing the result counts.
  - Moglix's "Best Sellers" strip below the brands is not included.

### 5.3 CategoryRail (99px, white, shadow-rail)
Measured from `03-category-rail.png` / `03b-mega-menu.png` (y from the rail's top edge, under the header's 1px line).
- 11 items, `justify-between`, each with px 16 (px 8 at lg). First label starts at x 32, last ends at x 1407 at 1440.
- Each item: padding-top 14 · **32×32** icon (`object-contain`) · 6px · label **13/16 500 ink-700**, centred, max 2 lines. Multi-word labels break at the most balanced word boundary ("24 hrs / Delivery", "Safety / Supplies"); single words stay on one line.
- Badge "NEW": **24×11**, `new-badge` bg, 8px/700 ink-900 text, radius-xs, pinned to the icon's **top-right** (3px outside, 3px up).
- Hover/focus: label and icon turn `brand-600`, and a 2px `brand-600` underline sits on the rail's bottom edge under the item.
- **Mega-menu** (lg+, opens on hover or keyboard focus, 120ms fade with 4px slide): full-width white panel under a 1px `line`, `shadow-card-hover`, **5 columns of equal width**, alternating white / `page`. Each child category is a heading (14/500 ink-900) followed by links to the brands stocked in it (14/400 ink-600, `/c/{child}?brand={brand}`). Children fill columns left to right and stack when there are more than 5. "View all {category} ›" (14/500 brand-600) closes the panel.
- Items: 24 hrs Delivery (NEW) · Cutting & Drilling · Power Tools · Measuring & Inspection · Hand Tools · Safety Supplies · Clamping & Workholding · Abrasives · Welding · Electricals · TS Express (NEW).
- Below lg: horizontal scroll (snap, hidden scrollbar), 72px items, 12/16 labels, no mega-menu.

### 5.4 HeroCarousel (`surface-muted` band, padding 20 0 15)
Measured from `04-hero.png` (2.2×) plus the tab bar in `00-home-full.png` (that capture ends 3px into it).
- Slide: full container width, **1408×297** at 1440 (full-page pass: `00-home-full.png` measures 1410×297. `04-hero.png` is cropped at the slide edge, so its 2.2× reading of 300 was off). Below that it keeps the **1408:297 ratio** (263 at 1280, 209 at 1024, 155 at 768), so banner artwork scales instead of being cropped. radius-md top corners only, `object-cover`.
- Artwork: `Banner.imageUrl` (2816×600) with `mobileImageUrl` via `<picture>` art direction (`getImageProps`; first slide `fetchPriority="high"` + eager). Under the artwork, a `.bg-brand-gradient` panel set from the banner's own title and subtitle plus a "Shop now" chip (DESIGN.md §6). It shows when the artwork file is missing, and the artwork removes itself on error, so no broken-image glyph appears.
- Arrows: **34px** white circles, `shadow-arrow`, `ChevronLeft/Right` 20 **ink-900**, 16px inset, vertically centred. md and up.
- Indicators: **all five shown**, 4px-tall pills with their bottoms 15px above the slide bottom. Each sits in a **24px-tall button with 4.5px side padding**, which satisfies WCAG 2.5.8 target size, so the visible gap is **9** (the reference has 8). Inactive: **15 wide, white**. Active: **35 wide, ink-900**. Clicking jumps to that slide.
- Autoplay every 5s (Embla loop, duration 25), paused on hover and on keyboard focus, and off under `prefers-reduced-motion`.
- **Tab bar** (attached under the slide): white, **h 54**, radius-md bottom corners, one equal column per slide (3 today; 5 in the reference) with full-height 1px **`surface-muted`** dividers. Each tab, from padding-top 9: title **12/16 500 UPPERCASE ink-700** + subtitle **12/16 400 ink-700**, both centred and truncated. Active tab: **title and subtitle** `brand-600`, with a 2px `brand-600` underline across the full column at the bar's bottom. Clicking a tab jumps to its slide; the active tab follows autoplay.
- 15px of band below the tab bar before the promo banners.
- Mobile (< md): 2.4:1 slides with 8px radius on all corners, tab bar and arrows hidden, indicators 12px above the bottom, swipe to change.

### 5.5 PromoBanners4 (`surface-muted` band, padding 0 0 20)
Measured from `05-promo-banners.png` (2.2×).
- Directly under the hero; the hero band's 15px bottom padding is the gap from the tab bar.
- 4 columns, **gap 15**, each **340.75×110** at 1440 (aspect 341:110), radius-md, `object-cover`, linked (hover scale 1.02 on the artwork).
- 20px of band below the banners.
- Artwork 684×220 (`Banner.imageUrl`). While missing, a `.bg-brand-gradient` panel set from the banner's title (16/700, 18 at 2xl) and subtitle (13, `brand-100`) plus a "Shop now" chip; at lg (237×76 cards) the panel drops the chip and uses 14/12 type.
- md: 2×2 grid. Mobile: horizontal snap row of 85%-wide cards (scroll-padding 16).

### 5.6 ProductCard (the core component, used everywhere)
Measured from `07-bestsellers.png` (2.2×, y from the card's top edge) and `07b-product-card-hover.png` (behaviour only, since it was captured at another scale).
- Size: **190** wide at lg+ (width comes from the carousel), white, 1px `line`/60 border, radius-md, padding **17 17 15** (16 plus the 1px border). Height 307 with a 2-line title.
- Image box: square **156**, `object-contain` on white, top at y 17. Hover: image scale 1.04.
- **10px** → rating row (h **17**): `RatingBadge` (success bg, white `rating` text "4.7" + 8px star, px 5.5/4.5, radius-xs) + 6px + `meta` "(76 Reviews)". With no reviews the row is hidden but keeps its 17px.
- **6px** → title `card-title` 14/20 ink-700, `line-clamp-2`, min-h 40 (cap at y 210 / 230).
- **10px** → price row: `price` 18/20 (ink top at y 259).
- 0px → MRP row: `mrp` "₹2,100" + 6px + `discount` "69% OFF" (ink top at y 279). Hidden (height kept) when mrp equals price.
- Whole card is a link to `/p/[slug]` (a stretched title link, so the action buttons stay separate controls).
- **Hover / keyboard focus** (07b): title turns `brand-600`, the rating row fades out and the text block slides up 23px, and the card's white backdrop extends 26px below the card with `shadow-card-hover`. The extension holds an outlined 35×35 `brand-600` cart button (adds `moq` units to the zustand cart) and an 8px gap, then a filled `brand-600` "BUY NOW" button (h 35, 13/700 white uppercase, radius-sm) that adds the item and goes to `/cart`. It is an overlay, so the carousel never changes height. 150ms ease-out.
- **Carousel**: Embla (`align: "start"`, `containScroll: "trimSnaps"`, `duration: 25`, `slidesToScroll: "auto"`), gap 16. The track starts at the container edge and **bleeds to the container's right edge** (the 7th card is clipped at 1440). Card widths: lg+ 190 · md (100vw−80)/4 · sm 36vw · base 40vw (≈ 7 / 6 / 5 / 4 / 2.5 / 2.2 visible). The viewport has 12px top and 42px bottom padding, pulled back with negative margins, so hover shadows and overlays are not clipped.
- **Arrows** (lg+ only): **40×40 white squares, no radius**, `shadow-arrow`, `ChevronRight`/`ChevronLeft` 26 ink-700 (hover `brand-600`), 130px below the card top (centred on the card). Next sits 18px inside the right edge, prev 2px inside the left. Hidden at the start/end.

- **Bestsellers section** (full-page pass): `mt-[37.5px]` (the title starts 37.5 below the CitiesDelivery panel in `00-home-full.png`; CitiesDelivery itself sits 15 below the promo band).

### 5.7 SectionHeader + ViewAllPill
- Row: `section-title` (**18/24 700 uppercase ink-700**) left, pill right, `items-center`, mb 20 (title ink ends 38px above the card tops).
- Pill (measured, 09-category-showcase.png): `brand-50` bg, `pill` text, **96×30**, px **15**, radius-sm (4), right edge on the container edge. Hover: `brand-100` bg.
- With a pill the row is 30 tall and the title sits centred in it; the row ends 20px above the content.

### 5.8 CitiesDelivery panel
- `brand-900` bg, radius-md, padding 20 20 20.
- Row 1: `panel-title` white "Cities with 24 Hours Delivery" · right: "UPDATE" button (white bg, `brand-600` 13/500 text, `MapPin` 14px, h 32, px 12, radius-sm, 1px brand-200 border).
- Row 2 (mt 20): chip row, `gap-3`. Chip: white bg, `chip` text, h 34, px 12, radius-sm. Active: `brand-50` bg, `brand-600` text, 1px `brand-500` border. Horizontal scroll on overflow.
- Row 3 (mt 20): carousel of **CityCategoryCard**: 158×219, white, radius-md, padding 6. Image 146×146 radius-sm with a soft `tile-1` radial backdrop, then label 14/400 ink-700 centred (2 lines), then "Starting From ₹329" 12/500 `success`. Gap 12.
- Changing the city re-filters the cards (client state; data comes from `CityCategory`).

### 5.9 ServiceBanners3 (white, `mt-[70px]`, padding-bottom 4)
Measured from `08-service-banners.png` (2.2×) and `00-home-full.png` (spacing).
- **70px** from the Bestsellers card bottoms to the banner tops. The first CategoryShowcase title's cap sits 72px below the banners: this section's 4px bottom padding plus the showcase's 59px top margin brings its header row to 63, and the title cap sits 8.6 into the 30px row.
- 3 columns, **gap 15**, each **459.3×150** at 1440 (16px container gutters), radius-lg (12; measured 12.7), whole card linked.
- Card surfaces, sampled from the reference: `brand-50` · `brand-100` · `tile-3`.
- Text block on the left, `w-[58%]` with pl 24, **vertically centred** (the reference blocks sit 26 above and 25 below in a 150 card):
  - title **22/26 500 ink-700**, one line (the reference titles are single-line, e.g. "Track Order": cap height 15.5 → 22px). The reference colour is a neutral #3c3c3c, closest to `ink-700`.
  - 8px → subtitle **13/15 400 ink-700**, max 2 lines (the reference wraps at about 160px with a 14.5px line pitch).
  - 16px → CTA `brand-600`, **12/500 white, h 28**, px 12, radius-sm; hover `brand-700`. The reference CTAs are baked into the artwork and disagree (20px on Brand Store, 34px on Track Order), so 28 is kept as the middle value and keeps the touch target. Label from `Banner.ctaLabel`.
- Right 42%: artwork-free illustration from data, which the artwork covers once it exists. GST Credit gets a `ReceiptIndianRupee` in a 104px `white/70` circle. Brand Store gets a 3×3 wall of white 72×44 tiles naming the top brands by range (`getStoreBrands`), flush left and clipped on the right, top and bottom like the reference logo wall. Track Order gets a `Truck` circle with a `brand-600` `MapPin` badge.
- Content (seed): "Easy GST Credit" / Request Quote → `/rfq` · "TS Brand Store" / Explore Store · "Track Order" / Track Now.
- lg (321-wide cards) and < md: title 18/22, subtitle 12/15 (max 3 lines), 80px illustration circles. md and xl+: full sizes.
- Below lg: horizontal snap row, cards `w-[85%]` capped at 459, height 150, scroll-padding 16.

### 5.10 CategoryShowcase
Measured from `09-category-showcase.png` (2.2045×; the box is 1408 wide) and the product row and spacing from `00-home-full.png`. All 10 blocks render in `showcaseOrder` (§1) from `getShowcaseBlocks()`. The wrapper carries `data-section="category-showcase"`, and each block is a `<section>` labelled by its title.
- **Spacing:** each block has `mt-[59px]`, so box bottom → next box top is **109**, and ServiceBanners3 → first header row is 63.
- SectionHeader (§5.7): category name + VIEW ALL → `/c/[slug]`.
- **Box:** `surface-muted`, radius-md, padding **20 20 30**. At 1440 it is **1408×665**.
- **Top row, xl+:** a flex row. On the left a BrandCard (`flex-1`, which comes to 479) that runs **into** the tiles with no gap. On the right a 4-tile grid, `w-[65%]` (889 at 1440), gap 20.
  - **BrandCard:** starts **30** below the box padding, **h 193** (content: pt 28, pb 29, pl 15, pr 20), radius-md, background a **diagonal** fade `bg-linear-to-br from-white to-white/40` (sampled alpha 1.0 top-left → 0.44 bottom-right over `surface-muted`).
    - Title "Top Brands & Related Categories" **14/20 500 ink-700**.
    - 14px → 4 brand circles: **80** (incl. a **2px `surface-muted`** ring, not `line`), white, logo `object-contain` 52, pitch **104** (gap 24; 16 at xl to fit the 423 card at 1280). The first circle is 20 in from the card.
    - Label **12/16 400 ink-700**, 6px below, centred, truncated. Each circle links to `/brands/[slug]`.
  - **CategoryTile:** **207.3×266.3**, `tile-n` (cycled per block), radius-md, padding 10 10 27.
    - Image box square (**187**) with radius-**md**.
    - 6px → `tile-title` (truncated), then `tile-sub` "Explore Now" directly below, both centred.
    - Links to `/c/[child]`. The block's 4 children with the most products are shown.
- **Product row:** 39.5 (`mt-10`) below the tiles. ProductCarousel `boxed`: lg+ cards **186 wide, gap 17 (pitch 203), min-h 309**. The track starts at the box padding and is clipped **25** inside the box's right edge (5px into the padding), so the 7th card shows 145px. The next arrow's right edge sits on that clip line, 130 below the card top. 12 products per block (most-reviewed in the category's children).
- **Missing files:** tile images fall back to a white radial "podium" with the parent category's lucide icon (`CategoryIcon`). Brand logos fall back to the brand name, 11/700 uppercase `brand-700`, inside the circle (`FallbackImage`).
- **Below xl:** BrandCard full width on top (mt 0), tiles below (gap 20): 4 columns at md+, 2 at base. Base circles are 64 with gap 8.
- **Compact block** (≤ 6 tiles + products, for a category with very few products): one row sized to its content, so no empty space. BrandCard (`flex-1`), then the tiles (**207** wide) and product cards (**186** wide) side by side, gap 20; below xl they share one grid (4 columns md+, 2 base). Larger categories keep the two-row layout above.

### 5.11 FeaturedArrivals
Same container as 5.10 with no top row: SectionHeader "FEATURED ARRIVALS" + `boxed` product carousel inside a `surface-muted` box.

### 5.12 Partners *(Tools Solutions client section)*
- Eyebrow "OUR PARTNERS" 12/500, tracking 0.3em, ink-500, centred between two 1px `line` rules.
- 3–6 logo cells, h 120, divided by 1px vertical `line` rules, logo greyscale → colour on hover. Logos: Bosch, Magicut, KPT, XPS, Dewalt, Makita.

### 5.13 Certifications *(Tools Solutions client section)*
Placed **below CustomerReviews** (client request; §1 order updated). Component `sections/Certifications` (server, `getCertificates()`) + `sections/CertificatesCarousel` (client). `data-section="certifications"`. Clean and image-only (client request).
- **Section:** container width, `pb-12`, white. `SectionHeader` (§5.7) "CERTIFICATIONS", 20px above the row.
- **Row:** Embla (align start, trimSnaps), cards **440 wide** (max 85%), gap 20, swipeable. Each card is a button holding only the certificate image (1600×1128, landscape): white, 1px `line` border, radius-md, padding 8, `shadow-card-hover` on hover. The image's accessible name is "{issuer} certificate: {title}, valid {dates}".
- **Navigation:** lg+ `CarouselArrow`s on the row edges, vertically centred, shown only when it overflows; below lg, dots (8px, active 24×8 `brand-600`).
- **Lightbox:** native `<dialog>` (`showModal`: focus trap, Esc) covering the viewport with its own `ink-900/80` dim layer (theme tokens don't reach `::backdrop`), centring a `min(92vw, 1100px)` white frame (padding 8, radius-md) with the image only, a round close button on the corner and previous / next buttons (also ←/→ keys). Clicking outside the certificate closes.
- **Data:** the client's scans in `src/lib/certificates/`, converted to `/images/certificates/*.webp` (1600×1128); titles, issuers and dates copied from the certificates (`prisma/seed/data/certificates.ts`).

### 5.14 CustomerReviews
Measured from `11-customer-reviews.png` (2.2014×) and `00-home-full.png` (spacing). Data: `getFeaturedReviews(8)` (`isFeatured`, newest first).
- **Spacing:** `mt-[23px]` from the box above (in Moglix, FeaturedArrivals). The section has **pb 40**, so the 15px grey divider of whatever follows (SeoContent, or ValueProps for now) starts 40 below the panel.
- **Panel:** container width (1408 at 1440), radius-md, **padding 15**, `bg-linear-to-b from-white from-[8%] to-brand-50`. Moglix's pink fade eases in slowly; it measures 337 tall.
- **Header:**
  - "Customer Reviews" **18/26 700 ink-700** (ink 149 wide; the 'C' is 13.6 tall).
  - 1px gap, then "Words of appreciation" **14/20 400 ink-700** (reference colour #3c3c3c).
  - 14px gap, then the carousel.
- **Carousel** (`ReviewsCarousel`, Embla like §5.6):
  - Cards **380 wide, gap 15** (pitch 395). At 1440 that shows 3 cards plus 193px of the 4th.
  - Clipped at the panel's inner padding edge.
  - Arrows lg+: the 40×40 `CarouselArrow`, edges on the clip lines, 103 below the card top (centred). Below lg, cards cap at `100% − 32px` and swipe.
- **ReviewCard** (`<figure>`): **380×246**, white, **1px `surface-muted` border**, radius-lg, px 15, fixed height so the dividers line up.
  - **Tag chip:** flush in the top-right corner, **h 28**, px 14, **13/700** `tag-fg` on `tag-bg`. `tag-bg` is sampled. The stem is about 2.1px, so 700. `tag-fg` is darkened from the sampled #e3a003 (1.9:1) to #8d6302 (4.57:1) for WCAG AA. Corners: top-right 11 (the card's inner radius), bottom-left 12, others square.
  - **Quote mark:** an inline SVG "66" (Roboto's “ is slanted). **22.7×17.3** of ink at (20, 22.7), `brand-600/50` (Moglix's red at exactly 50% → brand).
  - **Body:** line top at 48, **14/21 ink-700**, `line-clamp-4`, box h 120.
  - **Divider** at y **168**: 1px `line`, full inner width.
  - **Author:** 9.5px below the divider, **16/20 500 ink-700**, truncated.
  - **Stars:** 5px below the author. Five lucide `Star` icons at size 26, stroke 0, giving **21.8 of ink at a 30 pitch**, ink top at 206. Filled stars `star`, empty ones `star-empty`. 18px left before the card bottom.

### 5.15 SeoContent
- H1 `seo-h` "Tools Solutions – Trusted Online Store for Industrial Tools in India".
- Paragraphs `seo-body`, H2s `seo-h` at 15px with mt 24. Bulleted list items start with a bold lead ("**Cutting & Drilling:** …"), and inline links are `brand-600`.
- Content is in `src/content/seo-home.mdx` (written copy, about 700 words, see SPEC §6).

### 5.16 PopularSearches
- Title `panel-title` "Popular searches on Tools Solutions".
- 2 columns, gap-x 48, row gap 24. Each group: label chip (`page` bg, 12/700 UPPERCASE ink-700, px 6 h 22, radius-xs) then links `seo-body` separated by ` | ` in ink-400.

### 5.17 ValueProps
Measured in `00-home-full.png` (2.2×, layout at 1440) and `13-footer.png` (1.81×, captured at a wider viewport, so used for vertical distances only). y is measured from below the 15px grey bar.
- 5 equal columns of the px-16 container, each with px 14 (text starts at x 30). Below lg: 2 columns.
- 1px `surface-muted` dividers between columns (not before the first), from y 57 to the bottom of the description.
- Each item: icon 30 (`brand-600` stroke, `brand-100` fill), ink top at y 40 · 19px · title **14/20 700 ink-700** (cap at y 92) · 2px · description **12/16.5 ink-500** with `<b>` in 500 ink-700.
- Padding: top 39, bottom 42. The footer's top border sits at y 185.
- Items: Great Value · Nationwide Delivery · Secure Payment · Buyer Protection · 365 Days Help Desk. The help desk line is a green (`success`) WhatsApp Chat link when `NEXT_PUBLIC_WHATSAPP_NUMBER` is set, otherwise the support email, otherwise "Contact Us".

### 5.18 Footer
- 1px `line` top border, full-bleed. Same 5-column grid as ValueProps (2 columns on mobile, 3 on md).
- Columns: heading **14/20 700 ink-700**, cap 42px below the border (padding-top 37) · 12px · links **12/26 ink-700**, hover `brand-600`. **Tools Solutions** (About Us, Careers, Press, Blog, Sitemap) · **Help** (Contact Us, Track My Order, Buying Guide, Payments, Shipping) · **FAQs** (Order Tracking, Cancellation and Return, Refund, Warranty) · **TS Own** (Popular Searches, Best Deals, Online Assist, Brand Store) · **Miscellaneous** (Bulk Enquiry, TS Business, Supplier Central, Become a Partner).
- Contact row, 42px below the last link, height 32.5, inset 14 to match the column text. The reference has app-store badges (left), a 16px `brand-600` email with an envelope icon plus "In case of any concern, mail us" 12 ink-500 (centre), and 6 social circles of 32.5 with 9px gaps (right). Tools Solutions has no app yet, so the left slot shows the payment methods as 32px bordered chips (UPI, RuPay, Visa, Mastercard, GPay, PhonePe). The email renders when `NEXT_PUBLIC_SUPPORT_EMAIL` is set. Socials are added once the client's profile URLs are known.
- Bottom bar: 44px below the contact row, full-bleed `surface-muted`, height 53, text 12 ink-700. Left: "Terms of Use | Copyright | Privacy Policy | Compliance". Right: "© 2026 Tools Solutions, Noida. All Rights Reserved."

### 5.19 WhatsAppFab
56px circle, `success` bg, white `MessageCircle` 28, fixed bottom-right 24px, `shadow-card-hover`, scale 1.05 on hover. Links to `https://wa.me/<NEXT_PUBLIC_WHATSAPP_NUMBER>` and is not rendered when the number is unset.

---

## 6. Imagery rules
- **Product images:** transparent background (alpha WebP cut-outs), product trimmed and centred with a 7% margin, 800×800, ≤ 80KB, shown `object-contain` on the white card. Sources: the client's own listing photos (`/images/products/ts/`) and, where a product has none, Wikimedia Commons photos credited in `docs/IMAGE-CREDITS.md` (`/images/products/shared/`). Both are cut out with `pnpm images:cutout`. Banners and category tiles are built from the Commons photos (`pnpm images:photos`).
- **Category tiles / city cards:** product on a soft round podium backdrop (same style as the Moglix tiles), 600×600. Only the **10 top categories** have their own image; sub-category tiles reuse the matching shared product photo (`prisma/seed/data/products/shared-images.ts`).
- **Banners:** hero **2816×594**, promo4 684×220, service3 **918×300** (2× of 459×150), illustration only on the right ~42%, with no text and the left 58% kept plain so the live copy stays readable. Use the brand gradient and Tools Solutions typography inside banners. (Hero artwork: **2816×594**.) Never use Moglix's own banners.
- **Brand logos:** SVG or 200×200 PNG on transparent.
- All files live in `public/images/**` and are referenced by seed data. See `docs/SPEC.md §6` for sourcing.

## 7. Motion
- Card hover: 150ms ease-out (shadow + image scale).
- Carousel: Embla default with `duration: 25`.
- Mega-menu: 120ms fade with a 4px slide-down.
- Respect `prefers-reduced-motion`, which disables autoplay and scaling.

---

## 8. Product listing: `/c/[slug]`, `/brands/[slug]`, `/search`
Measured from `20-plp.png` and `21-plp-filters.png` (DPR 1, 1440). One layout for all three routes (`components/listing/ListingView`, `data-section="product-listing"`). Filters live in the URL and are parsed server-side with zod (`lib/listing-params.ts`); the client builds URLs with `lib/listing.ts`.

### 8.1 Page
- `surface-muted` page under the CategoryRail, container `px-4`, `pb-10`.
- **Breadcrumb** (`ui/Breadcrumb`): py 10, 12/16, links ink-700 (hover `brand-600`), `ChevronRight` 16 ink-500 between items with 6px gaps, current page ink-900 and not a link.
- Below the breadcrumb: filter column (242) + **15** gap + results (`flex-1`). Below lg the column turns into a "Filters (n)" button (h 40) that opens the same panel as a left drawer (≤ 320 wide, Esc / backdrop closes, page scroll locked).

### 8.2 Filter sidebar (`listing/FilterSidebar`, client)
- White, radius-md, **242** wide, sticky at `top: 80` with its own scroll (`max-h: 100dvh − 96`).
- Groups: **Category · Price · Brand · Customer Rating · Availability**. Each group has px 15, pt 15, pb 12 and a 1px `line` rule below (not after the last). Heading **14/500 ink-900** with a `Minus`/`Plus` 14 toggle on the right.
- **Category**: rows `ChevronRight` 16 + 14 ink-700 name + "(n)", py 7. Top category: its children with counts. Sub-category: "‹ Parent" link, then itself (`brand-600` 500). Brand store and search: the sub-categories in the result set, toggled as a `?category=` filter.
- **Checkbox rows** (Price, Brand, Rating, Availability): 15px native checkbox (`accent-brand-600`) + 8 + label 14 ink-700 + " (n)" ink-500, py 6 (row pitch ≈ 32 as in the reference). Options with 0 matches are disabled (ink-400) unless checked.
- **Price** buckets (Moglix's breaks): ₹1–500 · 501–1,000 · 1,001–2,500 · 2,501–5,000 · 5,001–10,000 · 10,001 & above. Multi-select (OR).
- **Brand**: search input **h 34**, radius-md, 1px `line`, `Search` 16 icon at 10, placeholder 13 ink-500. It filters the list client-side. List max-h 252 (≈ 8 rows), then scrolls. Brands are sorted by count.
- **Customer Rating**: "4★ & above", "3★ & above" (single choice; the star is `star` 12).
- **Availability**: "Show in stock only".
- Facet counts are over the route's whole product set, before the sidebar filters (as Moglix). Every change navigates (`router.push`, `scroll: false`, in a transition; the panel dims to 60% while pending) and resets to page 1. "Clear all" (12/500 `brand-600` uppercase) appears top-right when any filter is on.

### 8.3 Results header
- H1 **18/24 500 ink-900** (category name, "{Brand} Products", or "Search results for “q”").
- 8px → row: "Showing 1–24 of 31 Products" **12/16 ink-700** (left) · **Sort By:** 12 ink-500 + native select **175×30**, 13 ink-700, 1px `line`, radius-sm, `ChevronDown` 18 (right). 10px → grid panel.
- Sorts: Popularity (most reviewed, default) · Price: Low to High · Price: High to Low · Customer Rating · Newest First. Search adds Relevance (default there).

### 8.4 Product grid
- White panel, radius-md, padding **20** (10 below sm). Grid **4 columns at xl**, 3 at md, 2 at base; column gap 10, row gap 40 (room for the hover extension).
- `ProductCard variant="grid"`: no border at rest, padding 10, so product content starts **30** inside the panel (x 302 in the reference with the panel at 272). Image box capped at **204** square, left-aligned. Under the title, "By: {brand}" 12/16 ink-500. Everything else, including hover, is §5.6.
- Moglix's "Top Seller" ribbons and "flat Rs. 50 OFF with coupon" line are not reproduced (no such data).

### 8.5 Pagination
Moglix loads more on scroll; SPEC §2 asks for pages of **24**, so the pager uses the same idiom: centred, 40 below the grid, cells **h 36, min-w 36**, px 12, 1px `line`, radius-sm, 14 ink-700 (hover `brand-600` border and text). The current page is filled `brand-600` with white text. "‹ Prev" / "Next ›" at the ends (ink-400 when disabled). It shows the first and last page, ±1 around the current page, and "…" gaps.

### 8.6 Empty state and category copy
- No results: centred in the panel, py 64, 16/500 ink-900 title + a "Clear filters" button (h 36, `brand-600`) when filters are on, or "Continue shopping" otherwise.
- Category `seoText` sits in a white card 15 below the grid: "About {category}" 16/500 ink-900 + 12/20 ink-600 copy.
- Rail collection `24-hrs-delivery` lists `is24hr` products. `ts-express` has no product rule yet and shows the empty state.

## 9. Product detail: `/p/[slug]`
Measured from `22-pdp.png`, `22b-pdp-full.png`, `22c-pdp-gallery-zoom.png`, `23-pdp-specs.png` and `24-pdp-reviews.png` (DPR 1, 1440). Root `data-section="product-detail"`.

### 9.1 Layout (grid areas)
- `surface-muted` page, container `px-4`, breadcrumb as §8.1 (Home › parent › category › product).
- **xl:** columns **504 | 1fr | 280** with no gap. A single white panel holds gallery (radius-md left, 1px `line` right border) and the centre column (info, then specs). The **buy box** sits 10 to the right as its own card, sticky at `top: 80`. Reviews span the panel's width below (10 gap); "Similar Products" spans the full width under that. At 1440 that is 504 + 614 + 10 + 280.
- **md–lg:** 45/55 columns: gallery (sticky) | info, then the buy box under the info, then specs and reviews full width. Cards are separate with 10 gaps.
- **base:** gallery · info · buy box · specs · reviews, stacked.

### 9.2 Gallery (`product/ProductGallery`, client)
- Column padding 15 × 10. Main image **474** square (`object-contain` on white), `preload` on the first image.
- Thumbnails 12 below: **58×58**, gap 10, 1px `line` radius-sm (active `brand-600`). Hover or click switches the main image.
- "Hover to Zoom" 12/16 ink-500 centred, 14 below.
- Zoom (mouse only, md+): a **200×167** lens (1px `line-strong`, `ink-900/10`) follows the pointer. A **600×500** pane at 3× opens 15 to the right of the main image, over the centre column (white, 1px `line`, `shadow-card-hover`, z 30). Missing image files show a `Package` glyph and turn zoom off.

### 9.3 Title, brand, SKU, rating, price (`product/ProductSummary`)
- Centre column padding 15. H1 **24/30 500 ink-900**.
- 8 → "Brand: **Bosch**" (link `brand-600` 500) + 16 + "SKU: TS-…" (ink-700), all 12/16 ink-500.
- 12 → rating badge **h 24**, px 8, radius-xs, `success`, 13/500 white + 11 star · 6 · "(240 Reviews)" 12 ink-500, linking to `#reviews`.
- 20 → price **28/36 500 ink-900** + "(Inclusive of all taxes)" 14 ink-500 · 4 · "₹2,542 + ₹457 GST (18%)" 14/20 ink-500 (`lib/gst.ts`) · "MRP ~~₹4,479~~ 33% OFF" 14/20 (ink-500 / `success` 500).

### 9.4 Buy More & Save More, Offers
- 24 → "Buy More & Save More" 16/24 500 ink-900, 10 → cards **125×92**, gap 10, 1px `line` radius-md: "Qty 10 - 49" 14/500 ink-700 · "₹2,879 /pc" 16/500 ink-900 + 12 ink-500 · "36% OFF" 14/500 `success` (vs MRP). Clicking a card sets the buy-box quantity to its minimum. The tier the current quantity falls in is outlined `brand-600` on `brand-50`.
- 24 → **Offers & Benefits** card (1px `line`, radius-md; 16/500 heading over a 1px rule, rows 14/20 ink-700 with an 18px `brand-600` icon, gap 12). It stands in for Moglix's coupon strip, and every line is derived from the product: deepest bulk tier, GST input credit per unit with HSN, the manufacturer warranty, and "Ordering in bulk? Get a custom quote" → `/rfq`.

### 9.5 Buy box (`product/BuyBox`, client)
- White card **280** wide, radius-md, padding 15. The price is for the chosen quantity (bulk-tier aware) at 28/36 500 + "(Incl. of all taxes)", then the GST split and MRP/% OFF as §9.3.
- 16 → "Update Qty" 16/24 500 ink-900 · stepper: **30×30** −/+ (`brand-50` bg, 1px `brand-200`, radius-sm) around a **60×30** input (1px ink-700, 14/500). The range runs from MOQ to stock. 6 → hint 12/16 ink-500: minimum order, stock cap or line total.
- 16 → **ADD TO CART** (outlined `brand-600`, cart icon) and **BUY NOW** (filled `brand-600`), each **h 50**, radius-md, 15/700 uppercase, gap 15. Once the item is in the cart, ADD TO CART becomes "GO TO CART" (Moglix behaviour). BUY NOW adds the item (if needed) and goes to `/cart`.
- 15 → **Delivery Details** card (`brand-50 → white`, padding 15): 16/500 title, then a **h 40** field (radius-md, `MapPin` 16 `brand-600`, input, "CHECK" 13/700 `brand-600` behind a 1px rule). zod validates the 6-digit PIN (loaded on demand). The pincode is saved to the shared location store, so the header updates too. Result lines are 12/16: "Delivering to 201301 (Noida)", then "24-hour delivery available" (`success`, for `is24hr` products in a served PIN prefix) or "Ships from Noida with pan-India delivery".

### 9.6 About This Product (`product/ProductSpecs`, 23-pdp-specs.png)
- Same white column, under the offers (pt 20). "About This Product" **18/24 500** with a 1px `line` rule 10 below.
- 20 → "Product Specifications" 16/24 500, 10 → table: two equal columns, 1px **dashed** `line-strong` borders, cells px 15 py 9 (38 rows), 14/20 ink-700, even rows `surface-muted`. Rows: Brand (linked) · the product's specs · Item Code (SKU) · HSN Code · GST Rate · Sold As · Minimum Order Quantity (if > 1) · Warranty. The first 6 show, then "SHOW ALL SPECIFICATIONS".
- 24 → "Product Details" 16/24 500, then the description 14/22 ink-700 clamped to 4 lines with "READ MORE".
- Toggle links: 12/16 700 `brand-600` uppercase, 12 above.

### 9.7 Reviews & Ratings (`product/ProductReviews`, 24-pdp-reviews.png)
- White card, padding 15, `id="reviews"`. Title 18/24 500 ink-900, then the product name 14/20 ink-700.
- Summary (20 below): a 190-wide block with the average **32/40 700 `success`** + 26 star, then 12 → "Average rating based on N ratings and M reviews" 14/20 ink-700. 56 → histogram 5→1: label 14 ink-700 · **280×10** bar (`surface-muted`, `success` fill, radius-xs) · % 14 ink-500. 1px dashed `line-strong` rule, pb 24.
- Each review: py 15, dashed rule below. Five 22px stars (`success` / `star-empty`), 12 → author 14/20 ink-700 + " · company, city" ink-500, date 12/20 ink-500 ("26 Oct 2026", IST), 12 → title 14/700 ink-900, body 14/20 ink-700. Two show, then "VIEW n MORE REVIEWS ›".
- The average and count are the product's (`ratingAvg`, `ratingCount`). The histogram is drawn from the written reviews, as the caption says.

### 9.8 Similar Products
White card 10 below, padding 15 / 20 bottom. "Similar Products" 18/24 500 ink-900, 20 → `ProductCarousel boxed` of up to 12 products from the same sub-category (topped up from sibling sub-categories), most reviewed first.

### 9.9 SEO
`Product` JSON-LD with `Offer` (INR, availability, plus one offer per bulk tier with `eligibleQuantity`), `Brand`, HSN as `additionalProperty`, and `AggregateRating` when rated. Also `BreadcrumbList` (`lib/seo.ts`). `generateMetadata` sets the title, description, canonical and OG image.

## 10. Accounts, cart and checkout (Phase 5)
References: `30-cart.png` (cart) and `34-login.png` (login). Moglix's checkout address, payment and success screens (31–33) only appear after logging in, so they couldn't be captured (the capture rules forbid logging in). Those screens reuse the cart's card language below. `35-track-order.png` shows that Moglix gates tracking behind login. Ours is public (order number + mobile), per SPEC §2.

### 10.1 Login (`/login`, 34-login.png)
- Moglix opens a **700×497** popup. We render the same panel centred on the `surface-muted` page (py 64 at md+), radius-md, `shadow-card-hover`.
- **Left panel** (314, md+): `brand-900` (Moglix dark grey, mapped as in §2). "Welcome to Tools Solutions" 18/24 700 white, "Business buying, made simpler" 14/500 `brand-200`, then three benefit rows (22px `brand-200` icon + 14/20 white/90, gap 20) where Moglix pitches Mogli coins.
- **Right card**: white, radius-md, px 20, pt 20, pb 24, inset 60/30 in the dark panel. "Login or Sign Up" 16/24 500 ink-900. A 12/16 reason line ("Continue to place your order" / "Continue to track your orders"). 20 → **h 40** field with a "+91 -" prefix (1px `line-strong`, radius-sm). 30 → **CONTINUE** h 40, full width, `brand-600`, 14/500 uppercase.
- OTP step: "‹ Change number", "Enter OTP", a 6-digit field (`one-time-code`), **VERIFY & CONTINUE**, and "Resend code in 30s".
- Footer line 11/16 white: "By continuing, you agree to our Terms of Use & Privacy Policy".
- Moglix's email and Google buttons are left out (no such providers).
- Header (§5.2): signed out, "Login Now" → `/login?callbackUrl={current page}`. Signed in, "My Account ▾" opens a menu (signed-in number masked, My Orders, Logout).

### 10.2 Cart (`/cart`, 30-cart.png)
- Route group `(checkout)`: the promo strip, rail, value props and footer go. **CheckoutHeader** is 60px, white, `shadow-rail`, sticky. It has the logo plus five trust badges: a 22px `surface-muted` square with a 14px ink-600 icon, a 2-line 10/12 ink-700 label, px 16, and 1px `line` dividers. Hidden below md.
- Page `surface-muted`, container px 16, py 15. Left column `flex-1`, gap 16. Right column **408**, sticky at `top: 75`.
- **Delivery** card (min-h 60, 1px `line`, radius-md, px 15): "Delivery" 16/500 + a pincode line 12 ink-500 (`MapPin` 14 `brand-600`) · right "CHANGE" / "+ ADD PINCODE", h 30, px 30, 1px `brand-600`, 14/500 uppercase. The pincode's state sets the GST estimate (§10.7). The full address is chosen at checkout.
- **Get GST Invoice** (px 15, py 14): 18px checkbox · "Get GST Invoice" 14/500 ink-900 · "Claim **₹X** on your input tax credit" 12 ink-500 (amount 700 `success`). Checked, it opens GSTIN + Business name fields (h 40, two columns at sm+). The GSTIN is validated live: format, state code and mod-36 check digit (`lib/gstin.ts`), with "Valid GSTIN · registered in {state}" in `success`. The details are stored with the cart and carried into the order.
- "n items in your cart" 14/20 500 ink-900.
- **Item rows** (white card, 1px `line` rows, p 20): image 70 · name 16/22 ink-700 (2 lines, links to the PDP) · 8 → MRP 12 ink-400 struck + unit price 12/500 ink-900 "/ pc" + "Bulk price applied" (`success`) when a tier applies · qty control (**30×30** `brand-50` buttons, 1px `brand-200`, around a **60×30** input with 1px ink-900 and radius-md; at the minimum the left button is a bin that removes the line) · right (150): line value excl. GST 18/24 500 ink-900, "+ ₹X GST" 12 ink-500, "Free Shipping 🚚" 12 `success`. Moglix shows the pre-GST line price too.
- Live data: prices, tiers, stock, MOQ and GST come from `/api/cart/products`, never from the browser's stored price. Lines show "Out of stock", "Only n in stock" or "Minimum order is n", and these block checkout.
- **Proceed bar**: white, p 5, button **230×60**, `brand-600`, 15/700 uppercase. Signed out it reads "SIGN IN TO PROCEED" (→ `/login?callbackUrl=/checkout`). Signed in, "PROCEED TO CHECKOUT".
- Moglix's 24-hour / regular delivery toggle, per-item select checkboxes, coupons and "You May Be Interested In" are not built (no such data).
- **Empty cart**: 72px cart glyph, "Your cart is currently empty!" 18/500, a 14 ink-500 line, and CONTINUE SHOPPING (h 40).

### 10.3 Payment Summary (`checkout/PaymentSummary`)
- White, radius-md. "Payment Summary" (or "Order Summary") 18/24 500 with a 1px rule.
- Rows 15/20 ink-700, py 6, px 15: MRP (n Items) · Item Discount (−, `success`) · Price (excl. GST) · **CGST + SGST** (UP) or **IGST** (elsewhere), or a single "Total GST" with a 10px note until the state is known · Shipping "FREE" (`success` 500).
- "Amount Payable" 15/700 ink-900 between 1px rules. Then "You're saving ₹X on this order": 12/700 `success` on `success/10`, py 10.
- Money uses `formatINR` (paise shown only when non-zero).

### 10.4 Checkout (`/checkout`) and confirmation (`/checkout/success/[number]`)
- Signed-in only (otherwise redirects to `/login?callbackUrl=/checkout`). Same header, page and columns as the cart. Step bar: white, py 12, three 24px circles (current `brand-600`, done `success` with a tick, todo `surface-muted`) joined by 1px `line-strong` rules: **Address → Payment → Confirmation**.
- **Address**: "Select Delivery Address" 16/500. Saved addresses are radio cards (2 columns at sm+, p 15, 1px `line`; selected `brand-600` on `brand-50`, with a DEFAULT chip). "DELIVER HERE" (h 50, `brand-600`, 15/700) + "+ ADD DELIVERY ADDRESS" (outlined, h 30). Form: 40px fields, 12/500 labels. The pincode prefills State and City. State is a required select and is the GST place of supply.
- **Payment**: a "Delivering to" card with CHANGE · Get GST Invoice (§10.2) · payment radio cards: **Cash on Delivery**, and **Pay Online (test mode)** only where test payments are enabled (§10.7). Then a "Review Items" list. Right column: Order Summary + **PLACE ORDER · ₹total** (h 50, full width).
- **Confirmation**: centred card (py 40) with a 56px `success` check, "Order placed successfully!" 22/28 500, the order number, and TRACK ORDER / CONTINUE SHOPPING. Then the status timeline (§10.5), Delivery address + Payment & invoice cards (supply type, place of supply, GSTIN), items with SKU/HSN/GST/qty, and the Order Summary from the stored order.

### 10.5 Track order (`/track-order`)
- `surface-muted` page, centred column max-w 1000, py 24. White cards, p 20.
- "Track your order" 18/24 500, then a 14 ink-500 hint. Form: Order number + Mobile number (h 40) + TRACK (h 40, px 32).
- A miss gives one generic message. A hit shows a result card: number, status (`brand-600`), "Placed … · n items · ₹ · city PIN · masked mobile", and the timeline.
- **Timeline**: six steps (Order placed, Confirmed, Packed, Shipped, Out for delivery, Delivered). Reached steps are 24px `success` circles with ticks and IST event times, the rest are grey rings. Horizontal at sm+ with 2px connectors, vertical below. A cancelled order shows a single banner.
- Signed in: "Your Orders" (latest 10; number, date, items, total, status chip on `brand-50`). `?order=` shows that order's timeline without the phone check.

### 10.6 RFQ (`/rfq`)
- Two columns at md+ (form | 280 aside). "Bulk Orders? Get Custom Quotes" 18/24 500.
- Fields: name, company, mobile, email, GSTIN (checksum-validated), "What do you need?" textarea. 40px fields with errors under each. REQUEST QUOTE h 50.
- Server action + zod → `Rfq` row. Success shows a thank-you panel with reference RFQ-XXXXXX.
- `?product=slug` (from the PDP offers box) prefills product + SKU. A hidden honeypot field drops bots.

### 10.7 Rules
- **GST place of supply**: the seller is in Uttar Pradesh. A delivery state of Uttar Pradesh → CGST + SGST (equal halves, the odd paisa to SGST). Any other state → IGST. The total is the same either way.
- Per line: taxable = total × 100 / (100 + rate). Amounts are kept in paise (`lib/pricing.ts`).
- The cart estimates the state from the pincode (`lib/gst-state.ts`; prefixes that span two states, e.g. 244/247/262 UP–Uttarakhand, stay unknown). The order uses the address's State field.
- **Payments**: COD always. "Pay Online (test mode)" records PAID without charging and is offered only in development or with `PAYMENTS_TEST_MODE=1`, and the server enforces the same rule.


---

## 11. Error pages (Phase 6)

### 11.1 404 (`errors/NotFoundView`, 36-404.png)
Measured from `36-404.png` (1440, DPR 1; y from the rail's bottom edge).
- Routes: `app/not-found.tsx` (unmatched URLs; wraps the view in `layout/StoreShell` because it renders outside the `(store)` layout) and `app/(store)/not-found.tsx` (`notFound()` from PDP / PLP / brand). `data-section="not-found"`.
- Band: `surface-muted`, 15px side inset, flush under the CategoryRail. White panel, no radius, ends 543px below the rail (in the reference, without the search box).
- Hero art (`errors/ForkliftIllustration`): Moglix's forklift is their asset, so this is an original inline SVG with the same composition (forklift carrying a crate that reads **404 / PAGE NOT FOUND** over faded warehouse racking), filled only with theme tokens (`brand-800/900/950`, `ink-*`, `tile-3` crate, `tag-fg` tape, `new-badge` hazard plate). 640×372 at 40px below the panel top; scales to the panel width below md.
- Copy (Tools Solutions voice, Moglix shape): title **16/24 500 ink-900** "Oops!!! Page not Found!!", 39px below the art; body **14/20 400 ink-700**, 6px below.
- **Search box** (not in the Moglix reference; Phase 6 asks for it): the header `SearchBox` (suggestions included), max 600 wide, 20px under the body, then a "Go to homepage" `brand-600` 14/500 link. Panel bottom padding 42.
- **Trending Categories**: title 16/24 500 ink-900, 11px below the panel; 14px → six cards, **211×190**, gap **28**, white, radius-sm. Image box 90 at 28 from the top (category `imageUrl`, lucide category icon fallback), 6px → label 13/18 500 ink-900. Hover: `shadow-card-hover`, label `brand-600`. Data: `getTrendingCategories()` (first six showcase categories). 15px band → ValueProps (its own 15px divider makes the reference's 20).
- md: 3 columns, gap 12, cards 150 tall, 70px image box. Base: 2 columns.
- Status: unmatched URLs return **404**. `notFound()` thrown inside a PPR page after streaming starts keeps **200** and Next injects `noindex` (Next docs, not-found.js "Status codes").

### 11.2 Error (`errors/ErrorView`)
- Same panel and art; the crate reads **500 / NOT DELIVERED**. Title "Oops!!! Something went wrong!!", body asks to retry, then **TRY AGAIN** (filled `brand-600`, h 40, radius-sm, 14/500 uppercase, calls `retry()`) + **GO TO HOMEPAGE** (outlined) with a 16px gap; `Reference: <digest>` 12px ink-500 when the server error has one.
- `app/(store)/error.tsx` renders inside the store chrome, `app/(checkout)/error.tsx` under the checkout header, `app/error.tsx` (a group layout failed) under a bare 64px logo bar, and `app/global-error.tsx` (the root layout failed) brings its own `<html>`, `globals.css` and Roboto.
