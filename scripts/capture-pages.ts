/**
 * pnpm capture:pages — captures Moglix reference screenshots of the catalogue and public
 * pages into docs/design/ (design references only, SPEC §2 / §8).
 *
 * Rules: screenshots only (no asset downloads), never logs in, never submits a form,
 * waits ≥1s between navigations, and stops if a bot check / block page appears.
 */
import { mkdirSync } from "node:fs";
import path from "node:path";

import { chromium, type Locator, type Page, type Response } from "@playwright/test";

const OUT_DIR = path.join(process.cwd(), "docs/design");
const NAV_GAP_MS = 1500;

const URLS = {
  home: "https://www.moglix.com/",
  // Header search for "power drill" suggests this category (Power Tools › Drill Machines).
  plp: "https://www.moglix.com/power-tools/drills/114160000",
  // Bosch GSB 600 Professional 13mm 600W Impact Drill — listed on the PLP above.
  pdp: "https://www.moglix.com/bosch-gsb-600-600w-13mm-professional-impact-drill-06011a03f0/mp/msn85804poz492",
  brand: "https://www.moglix.com/brands/bosch",
  notFound: "https://www.moglix.com/this-page-does-not-exist-123",
} as const;

/**
 * Found by inspecting the live DOM after loadEverything() (Angular app; custom element
 * tag names and ids are more stable than the utility classes).
 */
const SELECTORS = {
  // PLP
  plpFilterSidebar: "#search-left-container listing-filter", // "Category / Price / Brand / Discount…" filters
  // PDP
  pdpGallery: "#left_fixed_section", // main image + thumbnails + "Hover to Zoom"
  pdpMainImage: "#left_fixed_section shared-product-carousel img", // hover target → .img-zoom-lens + .img-zoom-result
  pdpInfo: "#center_fixed_section .product-description-container", // title, rating, price, bulk tiers
  pdpBuyBox: "#right_fixed_section", // price + ADD TO CART / BUY NOW + delivery
  pdpAddToCart: { within: "#right_fixed_section", role: "button" as const, name: /add to cart/i },
  pdpSpecs: "product-feature-details", // "About This Product": key features, specifications table, details
  pdpReviews: "app-product-review", // "Reviews & Ratings"
  // Cart (/checkout)
  toastViewCart: "a.view_cart_btn", // "VIEW CART" in the "Product added successfully" toast
  cartRemoveItem: ".quantity-block .icon-bin", // bin icon left of the qty input
  // "REMOVE" in the remove / "MOVE TO WISHLIST" confirm (its accessible name doesn't match getByRole)
  cartRemoveConfirm: { css: "button", hasText: /^\s*remove\s*$/i },
  cartEmptyText: "text=/cart is currently empty/i",
  // Header
  headerLogin: { text: "Login Now" },
  headerTrackOrder: { text: "Track Order" },
  loginPopup: "section.info-update-popup", // login / sign-up modal
  loginPopupClose: "section.info-update-popup .icon-circle-delete",
  // "Pincode Unlocks Deals & Delivery" modal, opens ~10s after load when location is unknown
  pincodePopupClose: "app-location-update-popup .close-icon",
  anyOpenPopupClose: "popup-small.open .icon-circle-delete, app-pop-up.open .icon-circle-delete",
} as const;

type Result = { file: string; status: "saved" | "missing" | "capture manually"; reason: string };
const results: Result[] = [];
const missing: string[] = [];

class BlockedError extends Error {}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const out = (file: string) => path.join(OUT_DIR, file);

// ─── helpers ──────────────────────────────────────────────────────────────────

async function closePopups(page: Page) {
  try {
    await page.keyboard.press("Escape");
  } catch {}
  const candidates = [
    page.locator(SELECTORS.loginPopupClose),
    page.locator(SELECTORS.pincodePopupClose),
    page.locator(SELECTORS.anyOpenPopupClose),
    page.getByRole("button", { name: /^(close|✕|×|x|no thanks|later|not now|maybe later|dismiss)$/i }),
    page.locator('[aria-label*="close" i]'),
    page.locator(".modal .close, .popup .close, [class*='close-btn'], [class*='closeBtn'], .icon-close"),
    page.getByText(/^(no thanks|later|not now|maybe later)$/i),
  ];
  for (const loc of candidates) {
    try {
      const n = Math.min(await loc.count(), 5);
      for (let i = 0; i < n; i++) {
        const el = loc.nth(i);
        if (await el.isVisible()) await el.click({ timeout: 1500 });
      }
    } catch {}
  }
}

/**
 * Hide the scrollbar so shots are a true 1440px layout (SPEC §8: 1440 wide, DPR 1).
 * Injected after load: an init-script <style> is dropped when the Angular app hydrates.
 */
async function hideScrollbar(page: Page) {
  await page.addStyleTag({ content: "html{scrollbar-width:none!important}" }).catch(() => {});
}

async function settle(page: Page, timeout = 15_000) {
  await page.waitForLoadState("networkidle", { timeout }).catch(() => {});
}

async function loadEverything(page: Page) {
  await settle(page);
  for (let i = 0; i < 80; i++) {
    const done = await page.evaluate(() => {
      window.scrollBy(0, 600);
      return window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    });
    await sleep(300);
    if (done) break;
  }
  await sleep(1000);
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page);
}

async function shotElement(page: Page, locator: Locator, file: string) {
  await locator.scrollIntoViewIfNeeded();
  await sleep(800);
  await closePopups(page);
  await locator.screenshot({ path: out(file), animations: "disabled" });
}

async function shotFull(page: Page, file: string) {
  await closePopups(page);
  await hideScrollbar(page);
  await page.screenshot({ path: out(file), fullPage: true, animations: "disabled" });
}

async function shotViewport(page: Page, file: string) {
  await page.screenshot({ path: out(file), animations: "disabled" });
}

let lastNav = 0;
async function go(page: Page, url: string) {
  const wait = lastNav + NAV_GAP_MS - Date.now();
  if (wait > 0) await sleep(wait);
  const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60_000 });
  lastNav = Date.now();
  await sleep(2500);
  await assertNotBlocked(page, res, url === URLS.notFound);
  await hideScrollbar(page);
  await closePopups(page);
}

async function assertNotBlocked(page: Page, res: Response | null, expect404 = false) {
  const status = res?.status() ?? 0;
  const title = (await page.title().catch(() => "")) || "";
  const body = ((await page.locator("body").innerText().catch(() => "")) || "").slice(0, 3000);
  const botText =
    /captcha|are you a robot|verify you are human|access denied|request blocked|just a moment|unusual traffic|attention required/i;
  if (status === 403 || status === 429 || status === 503 || botText.test(title) || botText.test(body)) {
    throw new BlockedError(`bot check / block on ${page.url()} (HTTP ${status}, title "${title}")`);
  }
  if (!expect404 && status >= 400) throw new Error(`HTTP ${status} on ${page.url()}`);
}

/** Runs one capture with a single retry (Moglix occasionally stalls a navigation). */
async function capture(file: string, fn: () => Promise<void | string>, attempts = 2) {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const note = await fn();
      results.push({ file, status: "saved", reason: typeof note === "string" ? note : "" });
      console.log(`✓ ${file}`);
      return;
    } catch (err) {
      if (err instanceof BlockedError) throw err;
      const reason = (err as Error).message.split("\n")[0] ?? "unknown error";
      if (attempt < attempts) {
        console.warn(`↻ ${file}: ${reason} — retrying`);
        await sleep(NAV_GAP_MS);
        continue;
      }
      console.error(`✗ ${file}: ${reason}`);
      missing.push(file);
      results.push({ file, status: "missing", reason });
    }
  }
}

// ─── run ──────────────────────────────────────────────────────────────────────

const ALL_FILES = [
  "20-plp.png",
  "21-plp-filters.png",
  "22-pdp.png",
  "22b-pdp-full.png",
  "22c-pdp-gallery-zoom.png",
  "23-pdp-specs.png",
  "24-pdp-reviews.png",
  "25-brand-store.png",
  "30-cart.png",
  "34-login.png",
  "35-track-order.png",
  "36-404.png",
];

async function main() {
  mkdirSync(OUT_DIR, { recursive: true });
  console.log("SELECTORS =", SELECTORS);

  const browser = await chromium.launch({ headless: false, slowMo: 100 });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
  });
  const page = await context.newPage();

  try {
    // PLP ---------------------------------------------------------------------
    let plpOk = false;
    await capture("20-plp.png", async () => {
      await go(page, URLS.plp);
      await loadEverything(page);
      await closePopups(page);
      await shotFull(page, "20-plp.png");
      plpOk = true;
    });
    await capture("21-plp-filters.png", async () => {
      if (!plpOk) {
        await go(page, URLS.plp);
        await loadEverything(page);
      }
      await shotElement(page, page.locator(SELECTORS.plpFilterSidebar).first(), "21-plp-filters.png");
    });

    // PDP ---------------------------------------------------------------------
    await go(page, URLS.pdp);
    await loadEverything(page);
    await page
      .locator(SELECTORS.pincodePopupClose)
      .first()
      .waitFor({ state: "visible", timeout: 12_000 })
      .catch(() => {});
    await closePopups(page);

    await capture("22-pdp.png", async () => {
      await hideScrollbar(page);
      await page.evaluate(() => window.scrollTo(0, 0));
      await sleep(800);
      const bottoms = await Promise.all(
        [SELECTORS.pdpGallery, SELECTORS.pdpInfo, SELECTORS.pdpBuyBox].map((s) =>
          page.locator(s).first().evaluate((el) => {
            const r = el.getBoundingClientRect();
            return r.bottom + window.scrollY;
          }),
        ),
      );
      // Gallery + title/price column + buy box; the info column also holds bulk tiers, offers
      // and trust strip, so stop at the gallery/buy-box bottom (whichever is lower).
      const bottom = Math.max(bottoms[0] ?? 0, bottoms[2] ?? 0) + 15;
      await page.screenshot({
        path: out("22-pdp.png"),
        clip: { x: 0, y: 0, width: 1440, height: Math.ceil(bottom) },
        fullPage: true,
        animations: "disabled",
      });
    });
    await capture("22b-pdp-full.png", () => shotFull(page, "22b-pdp-full.png"));
    await capture("23-pdp-specs.png", () =>
      shotElement(page, page.locator(SELECTORS.pdpSpecs).first(), "23-pdp-specs.png"),
    );
    await capture("24-pdp-reviews.png", () =>
      shotElement(page, page.locator(SELECTORS.pdpReviews).first(), "24-pdp-reviews.png"),
    );
    await capture("22c-pdp-gallery-zoom.png", async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await sleep(800);
      await closePopups(page);
      // The zoom lens follows mousemove, so sweep the pointer onto the image instead of a bare hover.
      const box = await page.locator(SELECTORS.pdpMainImage).first().boundingBox();
      if (!box) throw new Error("main product image not visible");
      const cx = box.x + box.width / 2;
      const cy = box.y + box.height / 2;
      await page.mouse.move(cx - 60, cy - 60);
      await page.mouse.move(cx, cy, { steps: 10 });
      await page.locator(".img-zoom-result").first().waitFor({ state: "visible", timeout: 5000 }).catch(() => {});
      await sleep(600);
      await shotViewport(page, "22c-pdp-gallery-zoom.png");
      await page.mouse.move(5, 450);
    });

    // Cart --------------------------------------------------------------------
    await capture("30-cart.png", async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await closePopups(page);
      const { within, role, name } = SELECTORS.pdpAddToCart;
      await page.locator(within).getByRole(role, { name }).first().click();
      const viewCart = page.locator(SELECTORS.toastViewCart).first();
      await viewCart.waitFor({ state: "visible", timeout: 10_000 });
      await sleep(NAV_GAP_MS);
      await viewCart.click();
      await page.waitForURL(/\/checkout/, { timeout: 20_000 });
      lastNav = Date.now();
      await sleep(2500);
      await assertNotBlocked(page, null);
      await hideScrollbar(page);
      await loadEverything(page);
      await closePopups(page);
      await shotFull(page, "30-cart.png");

      // Clean up: remove the item again.
      let removed = "";
      try {
        await page.locator(SELECTORS.cartRemoveItem).first().click();
        const { css, hasText } = SELECTORS.cartRemoveConfirm;
        const confirm = page.locator(css, { hasText }).first();
        await confirm.waitFor({ state: "visible", timeout: 8000 });
        await confirm.click();
        await page.locator(SELECTORS.cartEmptyText).first().waitFor({ timeout: 10_000 });
        removed = "item removed from cart afterwards";
      } catch (e) {
        removed = `WARNING: could not confirm cart removal (${(e as Error).message.split("\n")[0]})`;
        console.warn(removed);
      }
      return removed;
    });

    // Brand store -------------------------------------------------------------
    await capture("25-brand-store.png", async () => {
      await go(page, URLS.brand);
      await loadEverything(page);
      await closePopups(page);
      await shotFull(page, "25-brand-store.png");
    });

    // 404 ---------------------------------------------------------------------
    await capture("36-404.png", async () => {
      await go(page, URLS.notFound);
      await loadEverything(page);
      await closePopups(page);
      await shotFull(page, "36-404.png");
    });

    // Track order: Moglix has no public tracking page (/dashboard/order redirects home when
    // logged out; /track-order 404s). The header "Track Order" opens the login gate instead.
    await capture("35-track-order.png", async () => {
      await go(page, URLS.home);
      await settle(page);
      await page.getByText(SELECTORS.headerTrackOrder.text, { exact: true }).first().click();
      await page.locator(SELECTORS.loginPopup).first().waitFor({ state: "visible", timeout: 10_000 });
      await sleep(1000);
      await shotViewport(page, "35-track-order.png");
      await page.locator(SELECTORS.loginPopupClose).first().click().catch(() => {});
      return "no public page; header Track Order opens the login gate (viewport shot)";
    });

    // Login popup (no phone number typed) ------------------------------------
    await capture("34-login.png", async () => {
      await go(page, URLS.home);
      await settle(page);
      await closePopups(page);
      await page.getByText(SELECTORS.headerLogin.text, { exact: true }).first().click();
      await page.locator(SELECTORS.loginPopup).first().waitFor({ state: "visible", timeout: 10_000 });
      await sleep(1000);
      await shotViewport(page, "34-login.png");
      await page.locator(SELECTORS.loginPopupClose).first().click().catch(() => {});
      return "login popup (viewport shot)";
    });
  } catch (err) {
    if (!(err instanceof BlockedError)) throw err;
    console.error(`\n⛔ STOPPED: ${err.message}`);
    const done = new Set(results.map((r) => r.file));
    for (const f of ALL_FILES) {
      if (!done.has(f)) results.push({ file: f, status: "capture manually", reason: "bot check / block" });
    }
  } finally {
    await browser.close();
  }

  console.log("\nfile | saved / missing | reason");
  console.log("---- | --------------- | ------");
  for (const f of ALL_FILES) {
    const r = results.find((x) => x.file === f) ?? { file: f, status: "missing", reason: "not attempted" };
    console.log(`${r.file} | ${r.status} | ${r.reason}`);
  }
  if (missing.length) console.log(`\nmissing: ${missing.join(", ")}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
