/**
 * pnpm images:photos — every product, category and banner image from real photos on Wikimedia Commons
 * (licences that allow commercial use: public domain, CC0, CC BY, CC BY-SA).
 *
 * - /images/products/shared/{key}.webp  only the credit: the transparent cut-outs are written by
 *                                       `pnpm images:cutout` (scripts/images-cutout.py) from the same cached originals
 * - /images/categories/{top}.webp       600×600: the photo of the category's first product, same treatment
 * - /images/banners/**                  hero (desktop + mobile), promo4, service3: product photo cards or scene
 *                                       photos on the right, banner copy on the left where the slot needs it
 * - docs/IMAGE-CREDITS.md + src/lib/image-credits.json: author, licence and source of every photo.
 *   CC BY / CC BY-SA require that credit to be shown wherever the photos are published.
 *
 * Downloads are cached in node_modules/.cache/ts-photos (Commons rate-limits repeat fetches) and decoded
 * only by the Chromium canvas (scripts/lib/raster.ts).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { banners } from "../prisma/seed/data/banners";
import { topCategories } from "../prisma/seed/data/categories";
import { products } from "../prisma/seed/data/products";
import { SHARED_PRODUCT_IMAGES } from "../prisma/seed/data/products/shared-images";

import productPhotoTitles from "./art/product-photos.json";
import { copyBlock, photoCard, photoPanel, svgDoc } from "./lib/banner";
import { withRaster } from "./lib/raster";

type ProductKey = (typeof SHARED_PRODUCT_IMAGES)[number]["key"];

/** Commons file per shared product photo, chosen by eye for a clean, true-to-product shot (shared with images-cutout.py). */
const PRODUCT_PHOTOS = productPhotoTitles as Record<ProductKey, string>;

/** Scene photos for banners that are not about one product. */
const SCENE_PHOTOS = {
  calculator: "File:Aurora electronic calculator DT210 02.jpg",
  "tool-wall": "File:Bristol Hackspace Tool Organisation.jpg",
  van: "File:1990 Ford Aerostar Cargo Van in Oxford White, front right.jpg",
} as const;
type SceneKey = keyof typeof SCENE_PHOTOS;

/** What fills the right side of each banner: product cards, or one wide scene photo. */
const BANNER_ART: Record<string, { cards?: ProductKey[]; scene?: SceneKey | ProductKey }> = {
  "magicut-cutters": { cards: ["annular-cutter"] },
  "welding-essentials": { cards: ["welding-machine"] },
  "polycab-wires": { scene: "house-wire" },
  "cordless-kits": { cards: ["impact-drill"] },
  "gst-credit": { scene: "calculator" },
  "brand-store": { scene: "tool-wall" },
  "track-order": { scene: "van" },
};
/** ServiceBanners3 card surfaces (brand-50, brand-100, tile-3): the copy side of those banners. */
const SERVICE_SURFACE: Record<string, string> = { "gst-credit": "#eff6ff", "brand-store": "#dbeafe", "track-order": "#fff2db" };

const ALLOWED = /^(public domain|pd|cc0|cc by(-sa)? [0-9.]+( [a-z]+)?)$/i;
const UA = "ToolsSolutionsImageFetch/1.0 (development build)";
const CACHE = path.join(process.cwd(), "node_modules/.cache/ts-photos");
const PUB = path.join(process.cwd(), "public");

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const strip = (html = "") => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const slug = (s: string) => s.replace(/[^a-z0-9]+/gi, "-").toLowerCase();

/** GET with Wikimedia's rate limits in mind: honours 429 Retry-After, backs off, then gives up. */
async function get(url: string | URL): Promise<Response> {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.status !== 429 && res.status !== 503) return res;
    const wait = Number(res.headers.get("retry-after")) * 1000 || 4000 * 2 ** attempt;
    console.log(`  … rate limited, retrying in ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
  throw new Error(`Still rate limited: ${url}`);
}

type Meta = { title: string; author: string; license: string; licenseUrl: string; source: string; mime: string };
type Photo = Meta & { bytes: Buffer };

/** Fetches (or reads from cache) one Commons photo, ~1600px wide, with its licence metadata. */
async function photo(title: string): Promise<Photo> {
  mkdirSync(CACHE, { recursive: true });
  const metaFile = path.join(CACHE, `${slug(title)}.json`);
  const binFile = path.join(CACHE, `${slug(title)}.bin`);
  if (existsSync(metaFile) && existsSync(binFile)) return { ...(JSON.parse(readFileSync(metaFile, "utf8")) as Meta), bytes: readFileSync(binFile) };

  const url = new URL("https://commons.wikimedia.org/w/api.php");
  url.search = new URLSearchParams({
    action: "query",
    format: "json",
    titles: title,
    prop: "imageinfo",
    iiprop: "url|mime|user|extmetadata",
    iiurlwidth: "1600",
    iiextmetadatafilter: "LicenseShortName|LicenseUrl|Artist|Credit",
  }).toString();
  const res = await get(url);
  if (!res.ok) throw new Error(`Commons API ${res.status} for ${title}`);
  type II = { thumburl: string; url: string; mime: string; user: string; descriptionurl: string; extmetadata: Record<string, { value: string }> };
  const page = Object.values(((await res.json()) as { query: { pages: Record<string, { imageinfo?: II[] }> } }).query.pages)[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) throw new Error(`Not found on Commons: ${title}`);
  const m = ii.extmetadata;
  const license = strip(m.LicenseShortName?.value);
  if (!ALLOWED.test(license)) throw new Error(`${title}: licence "${license}" is not allowed`);
  await sleep(1500); // be polite to upload.wikimedia.org
  const img = await get(ii.thumburl || ii.url);
  if (!img.ok) throw new Error(`Download ${img.status} for ${title}`);
  const bytes = Buffer.from(await img.arrayBuffer());
  const meta: Meta = {
    title: title.replace(/^File:/, ""),
    author: strip(m.Artist?.value) || strip(m.Credit?.value) || `${ii.user} (Wikimedia Commons uploader)`,
    license,
    licenseUrl: m.LicenseUrl?.value ?? "",
    source: ii.descriptionurl,
    mime: ii.mime,
  };
  writeFileSync(binFile, bytes);
  writeFileSync(metaFile, JSON.stringify(meta, null, 2));
  console.log(`↓ ${meta.title}  ${license}  ${meta.author}`);
  return { ...meta, bytes };
}

const dataUri = (bytes: Buffer, mime: string) => `data:${mime};base64,${bytes.toString("base64")}`;

async function main() {
  const productPhotos = new Map<string, Photo>();
  for (const [key, title] of Object.entries(PRODUCT_PHOTOS)) productPhotos.set(key, await photo(title));
  const scenePhotos = new Map<string, Photo>();
  for (const [key, title] of Object.entries(SCENE_PHOTOS)) scenePhotos.set(key, await photo(title));

  const credits: { file: string; title: string; author: string; license: string; licenseUrl: string; source: string }[] = [];
  const credit = (file: string, p: Photo) => credits.push({ file, title: p.title, author: p.author, license: p.license, licenseUrl: p.licenseUrl, source: p.source });
  const write = (file: string, bytes: Buffer, note = "") => {
    const out = path.join(PUB, file);
    mkdirSync(path.dirname(out), { recursive: true });
    writeFileSync(out, bytes);
    console.log(`✓ ${file}  ${(bytes.length / 1024).toFixed(0)} KB${note}`);
  };

  await withRaster(async ({ toWebp }) => {
    // Banner cards: the whole product, filling the square. The product files themselves are transparent
    // cut-outs from `pnpm images:cutout`, so only their credit is recorded here.
    const squares = new Map<string, Buffer>();
    for (const [key, p] of productPhotos) {
      squares.set(key, await toWebp(p.bytes, p.mime, { width: 800, height: 800, fit: "fill", blurFill: true, quality: 0.8 }));
      credit(`/images/products/shared/${key}.webp`, p);
    }

    // Category tiles: the photo of the category's first product that uses a Commons photo.
    for (const top of topCategories) {
      const key = products
        .find((pr) => pr.topCategorySlug === top.slug && pr.images[0]?.url.startsWith("/images/products/shared/"))
        ?.images[0]?.url.split("/").pop()?.replace(".webp", "");
      const p = key ? productPhotos.get(key) : undefined;
      if (!p || !key) throw new Error(`No photo for category ${top.slug}`);
      write(`/images/categories/${top.slug}.webp`, await toWebp(p.bytes, p.mime, { width: 600, height: 600, fit: "fill", blurFill: true, quality: 0.82 }), `  (${key})`);
      credit(`/images/categories/${top.slug}.webp`, p);
    }

    // Banners.
    const card = (k: ProductKey) => dataUri(squares.get(k)!, "image/webp");
    const scene = (k: string) => {
      const p = scenePhotos.get(k) ?? productPhotos.get(k)!;
      return dataUri(p.bytes, p.mime);
    };
    const art = async (file: string, w: number, h: number, body: string, used: Photo[]) => {
      write(file, await toWebp(Buffer.from(svgDoc(w, h, body)), "image/svg+xml", { width: w, height: h, fit: "contain", quality: 0.84 }));
      for (const p of used) credit(file, p);
    };
    const usedBy = (a: (typeof BANNER_ART)[string]) =>
      a.cards ? a.cards.map((k) => productPhotos.get(k)!) : [scenePhotos.get(a.scene!) ?? productPhotos.get(a.scene!)!];

    for (const b of banners) {
      const key = b.imageUrl.split("/").pop()!.replace(".webp", "");
      const a = BANNER_ART[key];
      // Hero slides use client-supplied artwork (banners.ts), not generated art.
      if (!a && b.slot === "HERO") continue;
      if (!a) throw new Error(`No art for banner ${key}`);
      const used = usedBy(a);

      if (b.slot === "HERO") {
        // Desktop 2816×594: copy at x 240; cards (460–490, gap 40, ~80% of the height) or a scene panel on the right.
        const cards = a.cards ?? [];
        const size = cards.length === 3 ? 460 : 490;
        const gap = 40;
        const x0 = 2776 - cards.length * size - (cards.length - 1) * gap;
        const right = a.cards
          ? cards.map((k, i) => photoCard(card(k), x0 + i * (size + gap), (594 - size) / 2, size)).join("")
          : photoPanel(scene(a.scene!), 1300, 0, 1516, 594, 0.4);
        await art(
          b.imageUrl,
          2816,
          594,
          `<rect width="2816" height="594" fill="url(#brandBg)"/>${right}${copyBlock({ x: 240, y: 170, title: b.title, subtitle: b.subtitle ?? "", eyebrow: true, title1: 96, sub: 46, chip: 76, maxWidth: 1100 })}`,
          used,
        );
        // Mobile 1200×500: copy on the left half, up to two cards (or the scene) on the right half.
        const mcards = cards.slice(0, 2);
        const ms = mcards.length === 2 ? 250 : 320;
        const mx0 = 1160 - mcards.length * ms - (mcards.length - 1) * 24;
        const mright = a.cards
          ? mcards.map((k, i) => photoCard(card(k), mx0 + i * (ms + 24), (500 - ms) / 2, ms)).join("")
          : photoPanel(scene(a.scene!), 560, 0, 640, 500, 0.4);
        await art(
          b.mobileImageUrl!,
          1200,
          500,
          `<rect width="1200" height="500" fill="url(#brandBg)"/>${mright}${copyBlock({ x: 64, y: 190, title: b.title, subtitle: b.subtitle ?? "", title1: 60, sub: 32, chip: 58, maxWidth: 480 })}`,
          used,
        );
      } else if (b.slot === "PROMO4") {
        // 684×220: copy on the left, one 180 card (20px clear of the edges) or a scene panel on the right.
        const right = a.cards ? photoCard(card(a.cards[0]!), 684 - 20 - 180, 20, 180) : photoPanel(scene(a.scene!), 360, 0, 324, 220, 0.45);
        await art(
          b.imageUrl,
          684,
          220,
          `<rect width="684" height="220" fill="url(#brandBg)"/>${right}${copyBlock({ x: 30, y: 74, title: b.title, subtitle: b.subtitle ?? "", title1: 28, sub: 18, chip: 34, maxWidth: 300 })}`,
          used,
        );
      } else {
        // SERVICE3 918×300: plain card surface on the left 58% (the site draws the copy), photo fading in on the right.
        await art(b.imageUrl, 918, 300, `<rect width="918" height="300" fill="${SERVICE_SURFACE[key]}"/>${photoPanel(scene(a.scene!), 500, 0, 418, 300, 0.45)}`, used);
      }
    }
  });

  writeFileSync(path.join(process.cwd(), "src/lib/image-credits.json"), JSON.stringify(credits, null, 2) + "\n");
  const md = [
    "# Image credits",
    "",
    "Generated by `pnpm images:photos`. Product, category and banner images are built from Wikimedia Commons photos (resized, filled to their frame, combined with banner copy).",
    "CC BY and CC BY-SA require this credit to be shown wherever the images are published (e.g. a credits page linked from the footer). Images derived from CC BY-SA photos stay CC BY-SA.",
    "",
    "| File | Photo | Author | Licence |",
    "|---|---|---|---|",
    ...credits.map((c) => `| \`${c.file}\` | [${c.title}](${c.source}) | ${c.author} | ${c.licenseUrl ? `[${c.license}](${c.licenseUrl})` : c.license} |`),
    "",
  ].join("\n");
  writeFileSync(path.join(process.cwd(), "docs/IMAGE-CREDITS.md"), md);
  console.log(`\nWrote docs/IMAGE-CREDITS.md and src/lib/image-credits.json (${credits.length} entries).`);
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
