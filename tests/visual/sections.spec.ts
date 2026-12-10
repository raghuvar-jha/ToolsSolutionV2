import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import { expect, type Page, test } from "@playwright/test";

import { prisma } from "../support/db";
import { HOME_SECTIONS, PAGE_SECTION_REFS } from "../support/sections";

/**
 * SPEC §8: screenshot every [data-section] at 1440 and 390 into tests/visual/__out__/, plus a full
 * page per route, and write __out__/index.html pairing each capture with its docs/design reference.
 * No pixel diff: the colours differ from Moglix on purpose.
 */
const OUT = path.join(process.cwd(), "tests/visual/__out__");
const WIDTHS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const;

type Shot = { page: string; width: number; section: string; file: string; ref?: string };
const shots: Shot[] = [];

const REFS: Record<string, string> = {
  ...Object.fromEntries(HOME_SECTIONS.filter((s) => s.ref).map((s) => [s.name, s.ref!])),
  ...PAGE_SECTION_REFS,
};

let routes: { name: string; url: string; prepare?: (page: Page) => Promise<void> }[] = [];

test.beforeAll(async () => {
  const [product, leaf, brand] = await Promise.all([
    prisma.product.findFirstOrThrow({ where: { name: { startsWith: "Taparia 1621 8 inch Combination Plier" } }, select: { slug: true } }),
    prisma.category.findFirstOrThrow({ where: { parentId: { not: null }, products: { some: {} } }, orderBy: { name: "asc" }, select: { slug: true } }),
    prisma.brand.findFirstOrThrow({ where: { products: { some: {} } }, orderBy: { name: "asc" }, select: { slug: true } }),
  ]);
  routes = [
    { name: "home", url: "/" },
    { name: "plp", url: `/c/${leaf.slug}` },
    { name: "search", url: "/search?q=drill" },
    { name: "brand", url: `/brands/${brand.slug}` },
    { name: "pdp", url: `/p/${product.slug}` },
    { name: "login", url: "/login" },
    { name: "track-order", url: "/track-order" },
    { name: "rfq", url: "/rfq" },
    { name: "404", url: "/this-page-does-not-exist-123" },
    {
      name: "cart",
      url: "/cart",
      // Last, so the other pages show an empty cart badge. A cart with one line: add it from the PDP first.
      prepare: async (page) => {
        await page.goto(`/p/${product.slug}`);
        await page.locator('[data-section="product-detail"]').getByRole("button", { name: "Add to cart" }).click();
      },
    },
  ];
  mkdirSync(OUT, { recursive: true });
});

/** Loads everything lazy (images, near-viewport carousels), then freezes sticky/fixed chrome. */
async function settle(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 60));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  await page.addStyleTag({
    content: `[data-section="header"],[data-section="checkout-header"]{position:static!important}
      *,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}`,
  });
  await page.evaluate(() => document.fonts.ready);
}

for (const vp of WIDTHS) {
  test.describe(`${vp.width}px`, () => {
    test.use({ viewport: vp });

    // Route names are only known after beforeAll, so one test per width walks every route.
    test(`every data-section at ${vp.width}`, async ({ page }) => {
      test.setTimeout(10 * 60_000);
      for (const r of routes) {
        await test.step(r.name, async () => {
          await r.prepare?.(page);
          await page.goto(r.url);
          await settle(page);
          const dir = path.join(OUT, String(vp.width), r.name);
          mkdirSync(dir, { recursive: true });

          await page.screenshot({ path: path.join(dir, "_page.png"), fullPage: true, animations: "disabled" });

          const names = await page.locator("[data-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-section") ?? ""));
          expect(names.length, `${r.name} has no [data-section]`).toBeGreaterThan(0);
          const seen = new Map<string, number>();
          for (const [i, name] of names.entries()) {
            const n = (seen.get(name) ?? 0) + 1;
            seen.set(name, n);
            const el = page.locator(`[data-section="${name}"]`).nth(n - 1);
            const box = await el.boundingBox();
            if (!box || box.width === 0 || box.height === 0) continue; // e.g. promo-strip below md
            const file = path.join(dir, `${String(i).padStart(2, "0")}-${name}${n > 1 ? `-${n}` : ""}.png`);
            await el.screenshot({ path: file, animations: "disabled" });
            shots.push({ page: r.name, width: vp.width, section: name, file: path.relative(OUT, file), ref: n === 1 ? REFS[name] : undefined });
          }
        });
      }
    });
  });
}

test.afterAll(() => {
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const rows = shots
    .map(
      (s) => `<tr><td>${s.width}</td><td>${esc(s.page)}</td><td><code>${esc(s.section)}</code></td>
        <td><a href="${esc(s.file)}"><img loading="lazy" src="${esc(s.file)}"></a></td>
        <td>${s.ref && s.width === 1440 ? `<a href="../../../docs/design/${esc(s.ref)}"><img loading="lazy" src="../../../docs/design/${esc(s.ref)}"></a>` : ""}</td></tr>`,
    )
    .join("\n");
  writeFileSync(
    path.join(OUT, "index.html"),
    `<!doctype html><meta charset="utf-8"><title>Visual sections</title>
<style>body{font:13px system-ui;margin:16px}table{border-collapse:collapse;width:100%}td{border-top:1px solid #ddd;padding:8px;vertical-align:top}img{max-width:640px;max-height:420px;border:1px solid #eee}</style>
<h1>data-section captures (${shots.length})</h1><p>Live capture left, Moglix reference right (1440 only). Layout should match; colours differ by design.</p>
<table><tr><th>Width</th><th>Page</th><th>Section</th><th>Live</th><th>Reference</th></tr>${rows}</table>`,
  );
});
