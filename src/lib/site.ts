/**
 * Business details used across the shell. Contact channels render only when configured,
 * so nothing links to a made-up number, address or profile.
 */
export const site = {
  name: "Tools Solutions",
  /** Canonical origin, no trailing slash. NEXT_PUBLIC_SITE_URL overrides it (e.g. preview deploys). */
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://toolssolutions.in").replace(/\/+$/, ""),
  city: "Noida",
  region: "Uttar Pradesh",
  /** E.164 digits without "+", e.g. 9198XXXXXXXX. Enables the WhatsApp FAB and chat links. */
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || null,
  /** Static so prerendered pages don't depend on the clock; bump each January. */
  copyrightYear: 2026,
} as const;

export const whatsappHref = (number: string) => `https://wa.me/${number}`;
