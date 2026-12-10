import { createHmac, randomInt } from "node:crypto";

import type { Page } from "@playwright/test";

import { prisma } from "../../src/lib/prisma";

export { prisma };

/** A fresh, valid-looking Indian mobile per run (starts 6–9), so OTP rate limits never collide. */
export function testMobile(): string {
  return `9${String(randomInt(0, 1_000_000_000)).padStart(9, "0")}`;
}

/**
 * Signs the page's browser context in through Auth.js's credentials endpoint, with an OTP the test
 * stores itself (same HMAC as src/lib/otp.ts). Production builds refuse to "send" an OTP without an
 * SMS provider, so the e2e can't read one from the server log.
 */
export async function signInWithOtp(page: Page, phone: string): Promise<void> {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET must be set for the e2e (it signs the OTP hash)");
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  await prisma.otpCode.create({
    data: { phone, codeHash: createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex"), expiresAt: new Date(Date.now() + 10 * 60_000) },
  });

  const { csrfToken } = (await (await page.request.get("/api/auth/csrf")).json()) as { csrfToken: string };
  const res = await page.request.post("/api/auth/callback/phone-otp", {
    form: { csrfToken, phone, code, callbackUrl: "/" },
    maxRedirects: 0,
  });
  const location = res.headers()["location"] ?? "";
  if (res.status() >= 400 || location.includes("error")) throw new Error(`Sign-in failed: ${res.status()} ${location}`);
}

/**
 * Removes everything the checkout e2e created for `phone`: puts ordered stock back, deletes orders
 * (items and events cascade), the user (addresses and cart cascade) and its OTP rows.
 */
export async function cleanupTestUser(phone: string): Promise<void> {
  const user = await prisma.user.findUnique({ where: { phone }, select: { id: true } });
  if (user) {
    const items = await prisma.orderItem.findMany({ where: { order: { userId: user.id } }, select: { productId: true, qty: true } });
    await prisma.$transaction([
      ...items.map((i) => prisma.product.update({ where: { id: i.productId }, data: { stock: { increment: i.qty } } })),
      prisma.order.deleteMany({ where: { userId: user.id } }),
      prisma.user.delete({ where: { id: user.id } }),
    ]);
  }
  await prisma.otpCode.deleteMany({ where: { phone } });
}
