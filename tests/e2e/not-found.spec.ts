import { expect, test } from "@playwright/test";

test.describe("404 (DESIGN.md §11.1)", () => {
  test("an unmatched URL returns 404 inside the store chrome", async ({ page }) => {
    const res = await page.goto("/this-page-does-not-exist-123");
    expect(res?.status()).toBe(404);
    await expect(page).toHaveTitle(/Page not found/);
    for (const s of ["header", "category-rail", "not-found", "value-props", "footer"]) {
      await expect(page.locator(`[data-section="${s}"]`)).toHaveCount(1);
    }
    const panel = page.locator('[data-section="not-found"]');
    await expect(panel.getByRole("heading", { level: 1 })).toHaveText("Oops!!! Page not Found!!");
    await expect(panel.getByRole("img", { name: /404 page not found/i })).toBeVisible();
    await expect(panel.getByRole("heading", { name: "Trending Categories" })).toBeVisible();
    await expect(panel.locator('a[href^="/c/"]')).toHaveCount(6);
    expect(await page.locator('meta[name="robots"]').getAttribute("content")).toContain("noindex");
  });

  test("an unknown product uses the store 404", async ({ page }) => {
    // notFound() fires after the PPR shell has started streaming, so Next keeps the 200 and injects
    // noindex instead (not-found.md "Status codes"); unmatched URLs above still get a real 404.
    await page.goto("/p/no-such-product-xyz");
    expect(await page.locator('meta[name="robots"]').first().getAttribute("content")).toContain("noindex");
    await expect(page.locator('[data-section="not-found"]')).toBeVisible();
    await expect(page.locator('[data-section="header"]')).toHaveCount(1);
  });

  test("the 404 search box searches the catalogue", async ({ page }) => {
    await page.goto("/missing-page");
    const search = page.locator('[data-section="not-found"]').getByRole("combobox", { name: /search products/i });
    await search.fill("bosch drill");
    await expect(page.locator('[data-section="not-found"]').getByRole("option").first()).toBeVisible();
    await search.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=bosch\+drill/);
    await expect(page.locator('[data-section="product-listing"]')).toBeVisible();
  });

  test("a trending category card opens its listing", async ({ page }) => {
    await page.goto("/missing-page");
    const card = page.locator('[data-section="not-found"] a[href^="/c/"]').first();
    const href = await card.getAttribute("href");
    await card.click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator('[data-section="product-listing"]')).toBeVisible();
  });
});
