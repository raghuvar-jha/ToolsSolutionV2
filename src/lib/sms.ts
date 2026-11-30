import "server-only";

/**
 * Login OTP delivery. Set SMS_PROVIDER=msg91 with MSG91_AUTH_KEY and MSG91_OTP_TEMPLATE_ID to send real
 * SMS (MSG91 OTP API v5). Without a provider, development logs the code to the server console and
 * production refuses, so a deploy never silently "sends" codes nobody receives.
 */
export async function sendLoginOtp(phone: string, code: string): Promise<void> {
  if (process.env.SMS_PROVIDER === "msg91") {
    const key = process.env.MSG91_AUTH_KEY;
    const template = process.env.MSG91_OTP_TEMPLATE_ID;
    if (!key || !template) throw new Error("MSG91_AUTH_KEY and MSG91_OTP_TEMPLATE_ID must be set");
    const url = new URL("https://control.msg91.com/api/v5/otp");
    url.search = new URLSearchParams({ template_id: template, mobile: `91${phone}`, otp: code }).toString();
    const res = await fetch(url, { method: "POST", headers: { authkey: key }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`MSG91 responded ${res.status}`);
    return;
  }
  if (process.env.NODE_ENV === "production") throw new Error("SMS delivery is not configured (SMS_PROVIDER)");
  console.info(`[dev] Login OTP for ${phone}: ${code}`);
}
