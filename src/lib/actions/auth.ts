"use server";

import { requestLoginOtp } from "@/lib/otp";
import { normalizeMobile } from "@/lib/phone";

export type RequestOtpState = { ok: true; phone: string; resendInSeconds: number } | { ok: false; error: string };

/** Step 1 of login (34-login.png): validate the mobile number and send a 6-digit code. */
export async function requestOtpAction(rawPhone: string): Promise<RequestOtpState> {
  const phone = normalizeMobile(String(rawPhone ?? ""));
  if (!phone) return { ok: false, error: "Enter a valid 10-digit mobile number" };
  const res = await requestLoginOtp(phone);
  return res.ok ? { ok: true, phone, resendInSeconds: res.resendInSeconds } : { ok: false, error: res.error };
}
