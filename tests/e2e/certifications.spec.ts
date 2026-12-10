import { expect, test } from "@playwright/test";

test.describe("Certifications (DESIGN.md §5.13)", () => {
  test("renders the three certificates below Customer Reviews and opens them in a lightbox", async ({ page }) => {
    await page.goto("/");
    const order = await page.locator("[data-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-section")));
    expect(order.indexOf("certifications")).toBe(order.indexOf("customer-reviews") + 1);

    const section = page.locator('[data-section="certifications"]');
    await section.scrollIntoViewIfNeeded();
    await expect(section.getByRole("heading", { name: "Certifications" })).toBeVisible();
    const cards = section.getByRole("button", { name: /^View .* certificate:/ });
    await expect(cards).toHaveCount(3);
    await expect(cards.nth(1)).toHaveAccessibleName(/Magicut/);
    await expect(cards.nth(2)).toHaveAccessibleName(/Xtra Precision Screws/);

    await cards.first().click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAccessibleName(/Ultra Tools/);
    await page.keyboard.press("ArrowRight");
    await expect(dialog).toHaveAccessibleName(/Magicut/);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });
});
