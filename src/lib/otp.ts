import "server-only";

import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { sendLoginOtp } from "@/lib/sms";

const TTL_MS = 10 * 60_000;
const RESEND_AFTER_MS = 30_000;
const MAX_PER_HOUR = 5;
const MAX_ATTEMPTS = 5;

function hash(phone: string, code: string): string {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET is not set");
  return createHmac("sha256", secret).update(`${phone}:${code}`).digest("hex");
}

export type OtpRequestResult = { ok: true; resendInSeconds: number } | { ok: false; error: string; retryInSeconds?: number };

/**
 * Issues a 6-digit login code for a normalised 10-digit mobile: one per 30 s, at most 5 an hour,
 * valid 10 minutes. Only an HMAC of the code is stored.
 */
export async function requestLoginOtp(phone: string): Promise<OtpRequestResult> {
  const now = Date.now();
  const recent = await prisma.otpCode.findMany({
    where: { phone, createdAt: { gt: new Date(now - 60 * 60_000) } },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true },
  });
  const last = recent[0];
  if (last && now - last.createdAt.getTime() < RESEND_AFTER_MS) {
    const wait = Math.ceil((RESEND_AFTER_MS - (now - last.createdAt.getTime())) / 1000);
    return { ok: false, error: `Please wait ${wait}s before requesting another code`, retryInSeconds: wait };
  }
  if (recent.length >= MAX_PER_HOUR) return { ok: false, error: "Too many codes requested. Try again in an hour." };

  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const row = await prisma.otpCode.create({ data: { phone, codeHash: hash(phone, code), expiresAt: new Date(now + TTL_MS) }, select: { id: true } });
  try {
    await sendLoginOtp(phone, code);
  } catch (err) {
    console.error("OTP delivery failed", err);
    // An undelivered code must not count against the resend limits or stay usable.
    await prisma.otpCode.delete({ where: { id: row.id } }).catch(() => {});
    return { ok: false, error: "We couldn't send the code right now. Please try again shortly." };
  }
  return { ok: true, resendInSeconds: RESEND_AFTER_MS / 1000 };
}

/** Checks a code against the latest live OTP for the number. 5 wrong tries burn the code. */
export async function verifyLoginOtp(phone: string, code: string): Promise<boolean> {
  if (!/^\d{6}$/.test(code)) return false;
  const otp = await prisma.otpCode.findFirst({
    where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
  });
  if (!otp || otp.attempts >= MAX_ATTEMPTS) return false;

  const a = Buffer.from(otp.codeHash, "hex");
  const b = Buffer.from(hash(phone, code), "hex");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    await prisma.otpCode.update({ where: { id: otp.id }, data: { attempts: { increment: 1 } } });
    return false;
  }
  // Consume atomically so a code can't be used twice in parallel.
  const { count } = await prisma.otpCode.updateMany({ where: { id: otp.id, consumedAt: null }, data: { consumedAt: new Date() } });
  return count === 1;
}
