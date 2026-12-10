/**
 * pnpm images:prompts — every image the seed references, with its size, format, style reference and a
 * design prompt, so the set can be produced (AI renders, client photos, dealer press images) and
 * dropped in with `pnpm images:import`.
 *
 *   pnpm images:prompts                 summary per group + the first rows of each
 *   pnpm images:prompts --all           every file
 *   pnpm images:prompts --group=product one group (icon | category | product | hero | promo4 | service3 | brand | certificate)
 *   pnpm images:prompts --missing       only files not yet in public/
 *
 * Always writes docs/IMAGE-PROMPTS.md (readable) and docs/image-prompts.json (for batch tools).
 */
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";

import { banners } from "../prisma/seed/data/banners";
import { brandLogoUrl, brands } from "../prisma/seed/data/brands";
import { categoryIconUrl, categoryImageUrl, railCollections, topCategories } from "../prisma/seed/data/categories";
import { certificates } from "../prisma/seed/data/certificates";
import { products } from "../prisma/seed/data/products";
import { SHARED_PRODUCT_IMAGES, sharedProductImageUrl } from "../prisma/seed/data/products/shared-images";

type Group = "icon" | "category" | "product" | "hero" | "promo4" | "service3" | "brand" | "certificate";
type Row = { group: Group; file: string; width: number; height: number; format: string; prompt: string; exists: boolean };

/** Group-level spec: DESIGN.md §5.3 / §6 sizes, and which of the three Moglix reference styles it follows. */
const GROUPS: Record<Group, { label: string; size: string; format: string; style: string }> = {
  icon: { label: "Category rail icons", size: "96×96 (shown 32×32)", format: "WebP, transparent", style: "Ref 1 (rail): tiny colourful product cluster, no outline icons. Done: pnpm images:icons" },
  category: { label: "Category tiles (10)", size: "600×600", format: "WebP", style: "Real photo of the category's first product on white (sub-category tiles reuse the product photos). Source: pnpm images:photos (Wikimedia Commons, credited in docs/IMAGE-CREDITS.md)" },
  product: { label: "Product images (15 shared)", size: "800×800", format: "WebP ≤ 80 KB, white bg", style: "Ref 3 (product cards): real photo on white. Source: pnpm images:photos (Wikimedia Commons, credited in docs/IMAGE-CREDITS.md). CLI only, not in docs/IMAGE-PROMPTS.md" },
  hero: { label: "Hero banners", size: "2816×594 desktop · 1200×500 mobile", format: "WebP", style: "Client-supplied artwork (prisma/seed/data/banners.ts), not generated" },
  promo4: { label: "Promo banners (4-up)", size: "684×220", format: "WebP", style: "Ref 2 (lower row): copy baked in on the left, product photo card or scene photo on the right. Built from real photos: pnpm images:photos" },
  service3: { label: "Service banners (3-up)", size: "918×300", format: "WebP", style: "DESIGN.md §5.9: plain card colour on the left (live copy on top), photo fading in on the right. Built from real photos: pnpm images:photos" },
  brand: { label: "Brand logos", size: "200×200", format: "PNG, transparent", style: "Official logo only (trademark): from the brand's press kit or dealer portal, never generated" },
  certificate: { label: "Dealer certificates", size: "1600×1128 (landscape)", format: "WebP", style: "Scan of the client's real certificate (src/lib/certificates/), never generated" },
};

const PUBLIC = path.join(process.cwd(), "public");
const exists = (url: string) => existsSync(path.join(PUBLIC, url));

const PACKSHOT =
  "pure white background (#FFFFFF), soft natural contact shadow, high-key studio softbox lighting, sharp focus edge to edge, accurate brand colours and markings, photorealistic e-commerce packshot, no text overlay, no watermark, no props, no people";
const BANNER_BG =
  "Background: smooth horizontal gradient from deep navy #162559 through #1c398e to royal blue #2a7af7. Left 58%: the banner copy set in Roboto (white bold title, light-blue subtitle, white SHOP NOW chip with arrow), because this artwork covers the site's live text panel. Right 42%: the subject, lit from the left on a soft light pool with subtle rays. No logos, no watermark, no red.";
const SERVICE_BG = (surface: string) =>
  `Left 58% kept completely plain in the card colour ${surface}, because the site draws the title, subtitle and button on top. Right 42%: the illustration on a soft white glow. No text, no logos.`;
const SERVICE_SURFACE: Record<string, string> = { "gst-credit": "#eff6ff (brand-50)", "brand-store": "#dbeafe (brand-100)", "track-order": "#fff2db (tile-3)" };

const PRODUCT_VIEWS = ["front three-quarter view at eye level, product centred and filling about 85% of the square"];

const rows: Row[] = [];
const add = (group: Group, file: string, width: number, height: number, prompt: string) =>
  rows.push({ group, file, width, height, format: GROUPS[group].format, prompt, exists: exists(file) });

const subName = new Map(topCategories.flatMap((t) => t.children.map((c) => [c.slug, { name: c.name, top: t.name }] as const)));

for (const c of [...railCollections, ...topCategories])
  add("icon", categoryIconUrl(c.slug), 96, 96, `${c.name}: small colourful product cluster icon, transparent background (see scripts/art/category-icons.ts)`);

const PODIUM = ["pale blue #e3eeff", "mint #e4f4ec", "cream #fff2db", "lavender #ece8ff", "sky #e2f3fb", "blush #fde9ec"];
topCategories.forEach((top, i) => {
  const tint = PODIUM[i % PODIUM.length];
  add("category", categoryImageUrl(top.slug), 600, 600, `Hero product group for "${top.name}" (${top.children.slice(0, 3).map((c) => c.name).join(", ")}) on a soft round podium, ${tint} backdrop, studio light, photoreal, square, no text.`);
});

// Products share 15 photos (prisma/seed/data/products/shared-images.ts): one prompt per shared photo.
for (const img of SHARED_PRODUCT_IMAGES) {
  const top = subName.get(img.subs[0])?.top;
  const used = products.filter((p) => (img.subs as readonly string[]).includes(p.categorySlug)).length;
  add("product", sharedProductImageUrl(img.key), 800, 800, `A ${img.title} (${top}; shared by ${used} products in ${img.subs.map((s) => subName.get(s)?.name ?? s).join(", ")}). Unbranded / no readable logos, ${PRODUCT_VIEWS[0]}, ${PACKSHOT}. 800×800 square.`);
}

const TILE_SUBJECT: Record<string, string> = {
  "magicut-cutters": "a set of TCT and HSS annular cutters fanned out next to a magnetic drill base",
  "welding-essentials": "an inverter MMA welding machine, welding helmet and a bundle of electrodes with a few sparks",
  "polycab-wires": "neat coils of red, blue and yellow FR house wire with a modular switch plate",
  "cordless-kits": "an open cordless combo kit case: drill driver, impact driver, two batteries and charger",
  "gst-credit": "a printed GST tax invoice, calculator and rubber stamp on a desk, clean flat-lay",
  "brand-store": "a tidy retail shelf of branded tool boxes and power tool cartons (no readable logos)",
  "track-order": "a delivery van leaving a warehouse dock with a map pin and route line",
};

for (const b of banners) {
  const key = b.imageUrl.split("/").pop()!.replace(".webp", "");
  const subject = TILE_SUBJECT[key] ?? b.title;
  if (b.slot === "HERO") {
    // Client-supplied artwork: listed once per file (slides may share one), nothing to generate.
    if (rows.some((r) => r.file === b.imageUrl)) continue;
    add("hero", b.imageUrl, 2816, 594, `Client-supplied hero artwork (used by "${b.title}"). Replace with the client's own export at 2816×594; do not generate.`);
    if (b.mobileImageUrl) add("hero", b.mobileImageUrl, 1200, 500, `Client-supplied mobile hero artwork. 1200×500, cropped from the same export; do not generate.`);
  } else {
    const [w, h] = b.slot === "PROMO4" ? [684, 220] : [918, 300];
    const bg = b.slot === "PROMO4" ? `${BANNER_BG} Keep the subject 16px clear of the edges.` : SERVICE_BG(SERVICE_SURFACE[key] ?? "#eff6ff");
    add(b.slot === "PROMO4" ? "promo4" : "service3", b.imageUrl, w, h, `${b.slot === "PROMO4" ? "Promo" : "Service"} banner "${b.title}" (${b.subtitle}). ${w}×${h}. Subject: ${subject}. ${bg}`);
  }
}

for (const b of brands) add("brand", brandLogoUrl(b.slug), 200, 200, `${b.name} official logo, centred on transparent, ~80% width. Source from ${b.name}'s press kit / dealer portal. Do not recreate or generate.`);
for (const c of certificates) add("certificate", c.imageUrl, 1600, 1128, `Scan of the client's real "${c.title}" certificate from ${c.issuer}, flat, colour-corrected, cropped to the page. Do not generate.`);

// ─── output ──────────────────────────────────────────────────────────────────

const args = process.argv.slice(2);
const all = args.includes("--all");
const onlyMissing = args.includes("--missing");
const groupArg = args.find((a) => a.startsWith("--group="))?.split("=")[1] as Group | undefined;
const order = Object.keys(GROUPS) as Group[];

const shown = rows.filter((r) => (!groupArg || r.group === groupArg) && (!onlyMissing || !r.exists));
const PER_GROUP = 3;

console.log(`\nImage inventory: ${rows.length} files, ${rows.filter((r) => r.exists).length} present, ${rows.filter((r) => !r.exists).length} missing\n`);
console.log("Group                      Files  Missing  Size                                  Format");
console.log("─".repeat(108));
for (const g of order) {
  const rs = rows.filter((r) => r.group === g);
  console.log(`${GROUPS[g].label.padEnd(26)} ${String(rs.length).padStart(5)}  ${String(rs.filter((r) => !r.exists).length).padStart(7)}  ${GROUPS[g].size.padEnd(37)} ${GROUPS[g].format}`);
}
for (const g of order) {
  const rs = shown.filter((r) => r.group === g);
  if (!rs.length) continue;
  console.log(`\n■ ${GROUPS[g].label}: ${GROUPS[g].size} · ${GROUPS[g].format}\n  Style: ${GROUPS[g].style}`);
  for (const r of all || groupArg ? rs : rs.slice(0, PER_GROUP)) {
    console.log(`  ${r.exists ? "✓" : "✗"} ${r.file}  [${r.width}×${r.height}]\n      ${r.prompt}`);
  }
  if (!all && !groupArg && rs.length > PER_GROUP) console.log(`  … ${rs.length - PER_GROUP} more (--all or --group=${g})`);
}

const md = [
  "# Image prompts",
  "",
  "Generated by `pnpm images:prompts` from the seed data. Do not edit by hand. Produce each file at the given size, then run `pnpm images:import <folder>` (files named by target name, e.g. `magicut-cutters.png`). Product photos (15 shared) are listed by `pnpm images:prompts --group=product`, not here.",
  "",
  ...order.filter((g) => g !== "product").flatMap((g) => {
    const rs = rows.filter((r) => r.group === g);
    return [
      `## ${GROUPS[g].label} (${rs.length})`,
      "",
      `**Size:** ${GROUPS[g].size} · **Format:** ${GROUPS[g].format}  `,
      `**Style:** ${GROUPS[g].style}`,
      "",
      "| | File | Size | Prompt |",
      "|---|---|---|---|",
      ...rs.map((r) => `| ${r.exists ? "✓" : "✗"} | \`${r.file}\` | ${r.width}×${r.height} | ${r.prompt.replace(/\|/g, "\\|")} |`),
      "",
    ];
  }),
].join("\n");
writeFileSync(path.join(process.cwd(), "docs/IMAGE-PROMPTS.md"), md);
writeFileSync(path.join(process.cwd(), "docs/image-prompts.json"), JSON.stringify(rows.filter((r) => r.group !== "product"), null, 2) + "\n");
console.log(`\nWrote docs/IMAGE-PROMPTS.md and docs/image-prompts.json (${rows.filter((r) => r.group !== "product").length} rows; product prompts stay in the CLI: --group=product).`);
