import { expect, test } from "@playwright/test";

import { cleanupTestUser, prisma, signInWithOtp, testMobile } from "../support/db";

const QUERY = "taparia combination plier";
const PRODUCT = /Taparia 1621 8 inch Combination Plier/i;

test.describe("search → PDP → add to cart → checkout", () => {
  const phone = testMobile();

  test.afterAll(async () => {
    await cleanupTestUser(phone);
  });

  test("a shopper finds a product, buys it with COD and gets a GST order", async ({ page }) => {
    // Search from the header (suggestions dropdown, then Enter submits to /search).
    await page.goto("/");
    const header = page.locator('[data-section="header"]');
    const search = header.getByRole("combobox", { name: /search products/i }).filter({ visible: true });
    await search.fill(QUERY);
    await expect(header.getByRole("option", { name: PRODUCT }).filter({ visible: true })).toBeVisible();
    await search.press("Enter");
    await expect(page).toHaveURL(/\/search\?q=taparia/);

    // Results → PDP.
    const listing = page.locator('[data-section="product-listing"]');
    await listing.getByRole("link", { name: PRODUCT }).first().click();
    await expect(page).toHaveURL(/\/p\//);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(PRODUCT);
    const pdp = page.locator('[data-section="product-detail"]');
    await expect(pdp).toContainText("Inclusive of all taxes");

    // Add to cart → the buy box flips to GO TO CART and the header badge counts it.
    await pdp.getByRole("button", { name: "Add to cart" }).click();
    await expect(header.getByRole("link", { name: /^Cart, 1 item/ }).filter({ visible: true })).toBeVisible();
    await pdp.getByRole("link", { name: "Go to cart" }).click();

    // Cart: the line is there and signed-out shoppers are sent to log in, returning to /checkout.
    await expect(page).toHaveURL(/\/cart$/);
    const cart = page.locator('[data-section="cart"]');
    await expect(cart.getByText(PRODUCT).first()).toBeVisible();
    await cart.getByRole("button", { name: "Sign in to proceed" }).click();
    await expect(page).toHaveURL(/\/login\?callbackUrl=%2Fcheckout/);

    // Log in (OTP seeded by the test), then check out.
    await signInWithOtp(page, phone);
    await page.goto("/checkout");
    const checkout = page.locator('[data-section="checkout"]');
    await expect(checkout.getByRole("heading", { name: "Select Delivery Address" })).toBeVisible();
    await checkout.getByLabel("Full name").fill("Rakesh Verma");
    await checkout.getByLabel("Mobile number").fill(phone);
    await checkout.getByLabel("Pincode").fill("201301");
    await checkout.getByLabel("City / District").fill("Noida");
    await checkout.getByLabel("Flat, plot, building, street").fill("B-42, Sector 63, Industrial Area");
    await checkout.getByLabel("State", { exact: true }).selectOption("Uttar Pradesh");
    await checkout.getByRole("button", { name: "Save and deliver here" }).click();

    await expect(checkout.getByRole("heading", { name: "Payment Method" })).toBeVisible();
    await expect(checkout.getByRole("radio", { name: /Cash on Delivery/ })).toBeChecked();
    await expect(checkout.getByRole("heading", { name: /Review Items \(1\)/ })).toBeVisible();
    await checkout.getByRole("button", { name: /^Place order · ₹/ }).click();

    // Confirmation page + the stored order (UP address → CGST + SGST, no IGST).
    await expect(page).toHaveURL(/\/checkout\/success\/TS-\d{6}-[A-Z2-9]{5}$/, { timeout: 20_000 });
    await expect(page.getByRole("heading", { name: "Order placed successfully!" })).toBeVisible();
    const number = page.url().split("/").pop()!;
    const order = await prisma.order.findUnique({ where: { number }, include: { items: true, user: true } });
    expect(order?.user.phone).toBe(phone);
    expect(order?.paymentMethod).toBe("COD");
    expect(order?.items).toHaveLength(1);
    expect(order?.items[0]?.name).toMatch(PRODUCT);
    expect(order?.supplyType).toBe("INTRA");
    expect(order?.cgst).toBeGreaterThan(0);
    expect(order?.igst).toBe(0);

    // The cart is emptied after the order.
    await page.goto("/cart");
    await expect(page.getByRole("heading", { name: "Your cart is currently empty!" })).toBeVisible();
  });
});
