/**
 * pnpm images:check — fails if any image the seed references is missing from public/ (SPEC §5.5).
 * Pass --all to list every missing file instead of the first few per folder.
 */
import { existsSync } from "node:fs";
import path from "node:path";

import { collectImageRefs } from "../prisma/seed/images";

const PUBLIC_DIR = path.join(process.cwd(), "public");
const showAll = process.argv.includes("--all");
const PER_FOLDER = 5;

function main() {
  const refs = collectImageRefs();
  const unique = [...new Map(refs.map((r) => [r.url, r])).values()];
  const missing = unique.filter((r) => !existsSync(path.join(PUBLIC_DIR, r.url)));

  if (missing.length === 0) {
    console.log(`✓ All ${unique.length} seed images exist in public/.`);
    return;
  }

  const byFolder = new Map<string, typeof missing>();
  for (const m of missing) {
    const folder = path.posix.dirname(m.url);
    byFolder.set(folder, [...(byFolder.get(folder) ?? []), m]);
  }

  console.error(`✗ ${missing.length} of ${unique.length} seed images are missing from public/:\n`);
  for (const [folder, items] of [...byFolder.entries()].sort()) {
    console.error(`  ${folder}/  (${items.length} missing)`);
    for (const m of showAll ? items : items.slice(0, PER_FOLDER)) {
      console.error(`    ${path.posix.basename(m.url).padEnd(36)} ← ${m.usedBy}`);
    }
    if (!showAll && items.length > PER_FOLDER) console.error(`    … ${items.length - PER_FOLDER} more (use --all)`);
  }
  process.exitCode = 1;
}

main();
