/**
 * pnpm images:icons — rasterises the category rail icons (scripts/art/category-icons.ts) to
 * public/images/icons/categories/{slug}.webp at 96×96 (3× the 32px rail size, DESIGN.md §5.3).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { railCollections, topCategories } from "../prisma/seed/data/categories";

import { CATEGORY_ICONS } from "./art/category-icons";
import { withRaster } from "./lib/raster";

const OUT = path.join(process.cwd(), "public/images/icons/categories");

async function main() {
  const slugs = [...railCollections.map((c) => c.slug), ...topCategories.map((c) => c.slug)];
  const missing = slugs.filter((s) => !CATEGORY_ICONS[s]);
  if (missing.length) throw new Error(`No icon art for: ${missing.join(", ")}`);
  mkdirSync(OUT, { recursive: true });
  await withRaster(async ({ toWebp }) => {
    for (const slug of slugs) {
      const webp = await toWebp(Buffer.from(CATEGORY_ICONS[slug]!), "image/svg+xml", { width: 96, height: 96, fit: "contain", quality: 0.92 });
      writeFileSync(path.join(OUT, `${slug}.webp`), webp);
      console.log(`✓ ${slug}.webp  96×96  ${(webp.length / 1024).toFixed(1)} KB`);
    }
  });
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
