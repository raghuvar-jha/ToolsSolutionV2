/**
 * pnpm images:import <folder> [--dry-run] [--force]
 *
 * Drops images into public/images at the exact size, format and name the seed expects (SPEC §5.5).
 * Name each source file after its target, any extension (png/jpg/jpeg/webp/avif/svg):
 *   annular-cutter.png       → /images/products/shared/annular-cutter.webp  800×800, contained on white
 *   power-pixel.png          → /images/banners/hero/power-pixel.webp        2816×594, cover
 *   bosch.svg                → /images/brands/bosch.png                     200×200, transparent
 * Targets come from the seed (prisma/seed/images.ts); unknown names are reported, never guessed.
 * Existing files are kept unless --force.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";

import { collectImageRefs } from "../prisma/seed/images";

import { type RasterOptions, withRaster } from "./lib/raster";

const PUBLIC = path.join(process.cwd(), "public");
const MIME: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml" };

/** Output spec per target folder (DESIGN.md §5.3, §6). */
function specFor(url: string): RasterOptions {
  if (url.startsWith("/images/products/")) return { width: 800, height: 800, fit: "contain", padding: 48, background: "#ffffff", quality: 0.82 };
  if (url.startsWith("/images/categories/")) return { width: 600, height: 600, fit: "cover", quality: 0.84 };
  if (url.startsWith("/images/icons/")) return { width: 96, height: 96, fit: "contain", quality: 0.92 };
  if (url.startsWith("/images/banners/hero/")) return url.endsWith("-mobile.webp") ? { width: 1200, height: 500, fit: "cover", quality: 0.8 } : { width: 2816, height: 594, fit: "cover", quality: 0.8 };
  if (url.startsWith("/images/banners/promo4/")) return { width: 684, height: 220, fit: "cover", quality: 0.84 };
  if (url.startsWith("/images/banners/service3/")) return { width: 918, height: 300, fit: "cover", quality: 0.84 };
  if (url.startsWith("/images/brands/")) return { width: 200, height: 200, fit: "contain", padding: 16, type: "image/png" };
  if (url.startsWith("/images/certificates/")) return { width: 1600, height: 1128, fit: "contain", background: "#ffffff", quality: 0.86 };
  throw new Error(`No output spec for ${url}`);
}

async function main() {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith("--"));
  const dry = args.includes("--dry-run");
  const force = args.includes("--force");
  if (!dir || !existsSync(dir) || !statSync(dir).isDirectory()) {
    console.error("Usage: pnpm images:import <folder> [--dry-run] [--force]");
    process.exitCode = 1;
    return;
  }

  const targets = new Map<string, string>();
  for (const r of collectImageRefs()) targets.set(path.posix.basename(r.url).replace(/\.[a-z]+$/i, "").toLowerCase(), r.url);

  const files = readdirSync(dir).filter((f) => MIME[path.extname(f).toLowerCase()]);
  const unknown: string[] = [];
  let written = 0;
  let skipped = 0;

  await withRaster(async ({ toWebp }) => {
    for (const f of files) {
      const url = targets.get(path.basename(f, path.extname(f)).toLowerCase());
      if (!url) {
        unknown.push(f);
        continue;
      }
      const out = path.join(PUBLIC, url);
      if (existsSync(out) && !force) {
        skipped++;
        continue;
      }
      const spec = specFor(url);
      if (dry) {
        console.log(`→ ${f}  ⇒  ${url}  ${spec.width}×${spec.height}`);
        continue;
      }
      const bytes = await toWebp(readFileSync(path.join(dir, f)), MIME[path.extname(f).toLowerCase()]!, spec);
      mkdirSync(path.dirname(out), { recursive: true });
      writeFileSync(out, bytes);
      written++;
      const kb = bytes.length / 1024;
      console.log(`✓ ${url}  ${spec.width}×${spec.height}  ${kb.toFixed(0)} KB${url.startsWith("/images/products/") && kb > 80 ? "  ⚠ over 80 KB" : ""}`);
    }
  });

  console.log(`\n${dry ? "Would import" : "Imported"} ${dry ? files.length - unknown.length - skipped : written}, kept ${skipped} existing (use --force), ${unknown.length} unmatched.`);
  if (unknown.length) console.log(`Unmatched (rename to a target from docs/IMAGE-PROMPTS.md):\n  ${unknown.join("\n  ")}`);
  if (!dry && written) console.log("Run `pnpm images:check` to see what is still missing.");
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
