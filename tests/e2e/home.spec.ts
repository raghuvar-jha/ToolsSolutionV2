import { expect, test } from "@playwright/test";

import { prisma } from "../support/db";
import { HOME_SECTIONS } from "../support/sections";

test.describe("home renders every DESIGN.md §1 section", () => {
  const hydrationErrors: string[] = [];

  test.beforeEach(async ({ page }) => {
    hydrationErrors.length = 0;
    page.on("console", (msg) => {
      if (msg.type() === "error" && /hydrat|did not match/i.test(msg.text())) hydrationErrors.push(msg.text());
    });
    await page.goto("/");
  });

  for (const s of HOME_SECTIONS) {
    const run = s.pending ? test.fixme : test;
    run(`${s.name}${s.pending ? " (not built yet: Phase 3)" : ""}`, async ({ page }) => {
      test.skip(!!s.env && !process.env[s.env], `${s.env} is not set, so the section is intentionally not rendered`);
      const section = page.locator(`[data-section="${s.name}"]`);
      await expect(section).toHaveCount(1);
      await section.scrollIntoViewIfNeeded();
      await expect(section).toBeVisible();
      if (s.blocks) {
        // One block per top category with a showcase slot (DESIGN.md §1 #9).
        const expected = await prisma.category.count({ where: { parentId: null, showcaseOrder: { not: null } } });
        await expect(section.locator(":scope > *")).toHaveCount(expected);
      }
    });
  }

  test("sections appear in DESIGN.md §1 order", async ({ page }) => {
    const order = await page.locator("[data-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-section")));
    const expected = HOME_SECTIONS.filter((s) => !s.pending && s.name !== "whatsapp-fab").map((s) => s.name);
    const seen = [...new Set(order)].filter((n): n is string => !!n && expected.includes(n));
    expect(seen).toEqual(expected);
  });

  test("real data renders (no empty carousels) and no hydration errors", async ({ page }) => {
    const cards = page.locator('[data-section="bestsellers"] a[href^="/p/"]');
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThan(5);
    await expect(page.locator('[data-section="bestsellers"]')).toContainText("₹");
    await page.locator('[data-section="footer"]').scrollIntoViewIfNeeded();
    expect(hydrationErrors).toEqual([]);
  });

  test("no horizontal scroll at 390", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
