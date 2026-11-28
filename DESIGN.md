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
| 4 | Hero carousel + tab bar | `sections/HeroCarousel` | `page` grey band | `04-hero.png` |
| 5 | 4-up promo banners | `sections/PromoBanners4` | `page` grey band | `05-promo-banners.png` |
| 6 | Cities with 24 Hours Delivery | `sections/CitiesDelivery` | `brand-900` panel | `06-cities-delivery.png` |
| 7 | Bestsellers | `sections/Bestsellers` | white | `07-bestsellers.png` |
| 8 | 3-up service banners | `sections/ServiceBanners3` | white | `08-service-banners.png` |
| 9 | Category showcase × N | `sections/CategoryShowcase` | white + `surface-muted` box | `09-category-showcase.png` |
| 10 | Featured Arrivals | `sections/FeaturedArrivals` | white + `surface-muted` box | `10-featured-arrivals.png` |
| 11 | Our Partners *(client)* | `sections/Partners` | white | `ts-partners.png` |
| 12 | Certifications *(client)* | `sections/Certifications` | `brand-800` block | `ts-certifications.png` |
| 13 | Customer Reviews | `sections/CustomerReviews` | white → `brand-50` gradient | `11-customer-reviews.png` |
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
  --color-tag-bg:     #fff1c2;  /* review tag chip */
  --color-tag-fg:     #c27c0e;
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

  /* Radii */
  --radius-xs: 2px;   /* rating badge */
  --radius-sm: 4px;   /* buttons, chips, inputs, pills */
  --radius-md: 8px;   /* cards, panels, banners */
  --radius-lg: 12px;  /* review cards, certification cards */

  /* Shadows */
  --shadow-card: 0 1px 4px rgb(16 24 40 / 0.06);
  --shadow-card-hover: 0 6px 18px rgb(16 24 40 / 0.12);
  --shadow-rail: 0 2px 6px rgb(16 24 40 / 0.06);
  --shadow-arrow: 0 2px 8px rgb(16 24 40 / 0.18);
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
| `section-title` | 20 / 28 | 500 | UPPERCASE | ink-900 | BESTSELLERS, ELECTRICALS… |
| `panel-title` | 18 / 26 | 500 | Title | white or ink-900 | Cities panel, Customer Reviews, Popular searches |
| `rail-label` | 13 / 17 | 500 | Title | ink-900 | category rail labels (2 lines max) |
| `nav` | 14 / 20 | 400 | Title | ink-700 | header actions |
| `card-title` | 14 / 20 | 400 | Title | ink-700 | product title, 2-line clamp |
| `price` | 18 / 24 | 500 | — | ink-900 | ₹639 |
| `mrp` | 12 / 16 | 400 | — | ink-400, line-through | ₹2,100 |
| `discount` | 12 / 16 | 700 | UPPER | success | 69% OFF |
| `rating` | 11 / 14 | 500 | — | white on success | 4.7 ★ |
| `meta` | 11 / 14 | 400 | — | ink-400 | (76 Reviews) |
| `tile-title` | 14 / 20 | 500 | Title | ink-900 | House Wires |
| `tile-sub` | 12 / 16 | 400 | Title | ink-500 | Explore Now |
| `pill` | 14 / 20 | 500 | UPPER | brand-600 | VIEW ALL |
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
- **Breakpoints:** `sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1440`.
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
1. **Logo** box 110 wide, from x 16 (reference logo ink 84×24.5). Interim text wordmark until the client SVG (`/images/brand/logo-dark.svg`) arrives.
2. **Location block** from x 142, 178 wide (the trailing space is the gap to search): `MapPin` 15px `brand-600` aligned to line 1 · 8px · line 1 "Location not set" / "Deliver to {pincode}" 12/500 ink-700 · line 2 "Select delivery location" / "{city}" **12/400 ink-700** + `ChevronRight` 16. Line-height 18 (baseline-to-baseline 18.2 in the reference). Clicking opens a pincode popover (zod-validated 6-digit PIN, persisted in the zustand location store).
3. **Search**: x 320 → 884, **`flex-1 max-w-[564px]`, h 40**. Input: 1px **`line-strong`** border, **radius-md** on the left, px 16, placeholder "Search Product, Category, Brand..." 14 **ink-500**. Button: 60×40 `brand-600`, radius-md on the right, white `Search` icon 20px.
4. **Actions** (`ml-auto`, items **50px** apart, icon 22 ink-700 + 12px + label 14/400): `CircleUser` "Login Now" (icon at x 981) · `Truck` "Track Order" (x 1130) · `ShoppingCart` "Cart" (x 1288) with a `brand-600` count badge (16px, 10/500 white) · 37px · `EllipsisVertical` 28 / stroke 2.5 (ink x 1396–1401), 11px from the container's right padding.
- Hover: text `brand-600`. Focus: `ring-2 ring-brand-500`.
- Responsive: **xl** as above · **lg** Track Order label hidden, items 24 apart · **md** icons only, items 20 apart · **< md** row 1 logo + cart + kebab (56px), row 2 full-width search, row 3 single-line location ("Deliver to 201301 · Noida ›"). The kebab menu carries Login and Track Order below `md`.

### 5.3 CategoryRail (99px, white, shadow-rail)
Measured from `03-category-rail.png` / `03b-mega-menu.png` (y from the rail's top edge, under the header's 1px line).
- 11 items, `justify-between`, each with px 16 (px 8 at lg). First label starts at x 32, last ends at x 1407 at 1440.
- Each item: padding-top 14 · **32×32** icon (`object-contain`) · 6px · label **13/16 500 ink-700**, centred, max 2 lines. Multi-word labels break at the most balanced word boundary ("24 hrs / Delivery", "Safety / Supplies"); single words stay on one line.
- Badge "NEW": **24×11**, `new-badge` bg, 8px/700 ink-900 text, radius-xs, pinned to the icon's **top-right** (3px outside, 3px up).
- Hover/focus: label and icon turn `brand-600`, and a 2px `brand-600` underline sits on the rail's bottom edge under the item.
- **Mega-menu** (lg+, opens on hover or keyboard focus, 120ms fade with 4px slide): full-width white panel under a 1px `line`, `shadow-card-hover`, **5 columns of equal width**, alternating white / `page`. Each child category is a heading (14/500 ink-900) followed by links to the brands stocked in it (14/400 ink-600, `/c/{child}?brand={brand}`). Children fill columns left to right and stack when there are more than 5. "View all {category} ›" (14/500 brand-600) closes the panel.
- Items: 24 hrs Delivery (NEW) · Cutting & Drilling · Power Tools · Measuring & Inspection · Hand Tools · Safety Supplies · Clamping & Workholding · Abrasives · Welding · Electricals · TS Express (NEW).
- Below lg: horizontal scroll (snap, hidden scrollbar), 72px items, 12/16 labels, no mega-menu.

### 5.4 HeroCarousel (page band, padding-top 20)
- Slide: full container width, **1408×300** (aspect 4.69:1), radius-md top corners only, `object-cover`.
- Arrows: 40px white circles, `shadow-arrow`, `ChevronLeft/Right` 20px ink-700, 16px inset from the edges, vertically centred.
- Indicator: 24×3 bar centred 8px above the bottom edge (active = ink-900, others hidden).
- Autoplay every 5s, pause on hover.
- **Tab bar** (attached under the slide): white, h 56, radius-md bottom corners, 5 equal columns with 1px `line` dividers. Each tab: title 13/500 UPPERCASE ink-900 + subtitle 12/400 ink-500, both centred. Active tab: text `brand-600`, 2px `brand-600` bottom border. Clicking a tab jumps to its slide, and the active tab follows autoplay.
- Mobile: 2.4:1 slides, tab bar hidden, dots shown.

### 5.5 PromoBanners4 (page band, padding 20 0 24)
- 4 columns, `gap-5` (20px), each **342×110**, radius-md, `object-cover`, linked.

### 5.6 ProductCard (the core component, used everywhere)
- Size: **187 × 308** at 2xl (width comes from the carousel), white bg, 1px `line` border at 60% opacity, radius-md, padding 16 16 14.
- Image box: square 155×155, `object-contain`, centred. Hover: image scale 1.04, card `shadow-card-hover`.
- 14px gap → rating row: `RatingBadge` (success bg, white, `rating` text "4.7 ★", px 4, h 16, radius-xs) + 6px + `meta` "(76 Reviews)". If there are no reviews, hide the row but keep its height (16px).
- 8px → title `card-title`, `line-clamp-2`, min-h 40.
- 8px → price row: `price` "₹639"
- 2px → MRP row: `mrp` "₹2,100" + 6px + `discount` "69% OFF". Hide the row when mrp equals price.
- Whole card is a link to `/p/[slug]`.
- Carousel: Embla, gap 16px, next/prev arrows are 40px white circles with `shadow-arrow`, half-overlapping the right/left edge of the track, vertically centred on the image. Hide the prev arrow at the start and the next arrow at the end.

### 5.7 SectionHeader + ViewAllPill
- Row: `section-title` left, pill right, `items-center`, mb 20.
- Pill: `brand-50` bg, `pill` text, h 32, px 16, radius-sm. Hover: `brand-100` bg.

### 5.8 CitiesDelivery panel
- `brand-900` bg, radius-md, padding 20 20 20.
- Row 1: `panel-title` white "Cities with 24 Hours Delivery" · right: "UPDATE" button (white bg, `brand-600` 13/500 text, `MapPin` 14px, h 32, px 12, radius-sm, 1px brand-200 border).
- Row 2 (mt 20): chip row, `gap-3`. Chip: white bg, `chip` text, h 34, px 12, radius-sm. Active: `brand-50` bg, `brand-600` text, 1px `brand-500` border. Horizontal scroll on overflow.
- Row 3 (mt 20): carousel of **CityCategoryCard**: 158×219, white, radius-md, padding 6. Image 146×146 radius-sm with a soft `tile-1` radial backdrop, then label 14/400 ink-700 centred (2 lines), then "Starting From ₹329" 12/500 `success`. Gap 12.
- Changing the city re-filters the cards (client state; data comes from `CityCategory`).

### 5.9 ServiceBanners3
- 3 columns, gap 20, each **458×190**, radius-lg, image + overlaid text block on the left (title 22/500 ink-900, sub 13 ink-600, CTA button `brand-600` 12/500 white h 28 px 12 radius-sm).
- Content: "Easy GST Credit for Your Business" (financing) · "Tools Solutions Brand Store" (brand logos collage) · "Track Order" (truck illustration).

### 5.10 CategoryShowcase
- SectionHeader (category name, VIEW ALL → `/c/[slug]`).
- Container: `surface-muted` bg, radius-md, padding 24.
- **Top row** (h 330): grid `[485px 1fr]`, gap 24.
  - Left **BrandCard**: white→transparent left-to-right gradient, radius-md, padding 20, vertically centred at h 190. Title "Top Brands & Related Categories" 14/500 ink-900. Then 4 brand circles: 78px white circle, 1px line border, logo `object-contain` at 52px, label 13/400 ink-600 below, gap 30.
  - Right: 4 **CategoryTile**s, gap 24, each 203×267, bg `tile-n` (cycle by block index), radius-md, padding 10. Image 186×186 radius-sm (white podium backdrop), then `tile-title` and `tile-sub` "Explore Now", centred.
- **Bottom row** (mt 24): ProductCarousel of 10–12 ProductCards on white.

### 5.11 FeaturedArrivals
Same container as 5.10 with no top row: SectionHeader "FEATURED ARRIVALS" + product carousel inside a `surface-muted` box.

### 5.12 Partners *(Tools Solutions client section)*
- Eyebrow "OUR PARTNERS" 12/500, tracking 0.3em, ink-500, centred between two 1px `line` rules.
- 3–6 logo cells, h 120, divided by 1px vertical `line` rules, logo greyscale → colour on hover. Logos: Bosch, Magicut, KPT, XPS, Dewalt, Makita.

### 5.13 Certifications *(Tools Solutions client section)*
- `brand-800` block, radius-lg, padding 48 48 0, h 330. Cards overlap the block bottom edge by 110px.
- Title "CERTIFICATIONS" 40/700 white + sub "– Our certifications and authorisations" 15 white/80. A "Certificates" pill button sits on the right (brand-900 bg, white text, radius-full, h 48, px 28).
- 3 certificate cards: white, radius-lg, padding 10, aspect 1.25, `shadow-card-hover`. Clicking one opens a lightbox.

### 5.14 CustomerReviews
- Wrapper: radius-md, `bg-gradient-to-b from-white to-brand-50`, padding 20.
- Header: `panel-title` "Customer Reviews" + sub "Words of appreciation" 14 ink-600.
- Carousel of **ReviewCard**s, 4 visible at 2xl, each 462×290, white, radius-lg, padding 20.
  - Top-right tag chip ("Fast Delivery", "Genuine Product", "Great Value", "Bulk Ready"): `tag-bg`/`tag-fg`, 13/500, px 12 h 28, radius 0 12px 0 8px.
  - Quote glyph `“` 40px `brand-600` at 60% opacity.
  - Text 14/24 ink-700, max 4 lines.
  - Divider, then name 16/500 ink-900, then 5 stars 20px (`star` / `star-empty`).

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
- **Product images:** transparent or white background, product centred, 800×800 WebP, ≤ 80KB.
- **Category tiles / city cards:** product on a soft round podium backdrop (same style as the Moglix tiles), 600×600.
- **Banners:** hero 2816×600, promo4 684×220, service3 916×380. Use the brand gradient and Tools Solutions typography inside banners. Never use Moglix's own banners.
- **Brand logos:** SVG or 200×200 PNG on transparent.
- All files live in `public/images/**` and are referenced by seed data. See `docs/SPEC.md §6` for sourcing.

## 7. Motion
- Card hover: 150ms ease-out (shadow + image scale).
- Carousel: Embla default with `duration: 25`.
- Mega-menu: 120ms fade with a 4px slide-down.
- Respect `prefers-reduced-motion`, which disables autoplay and scaling.