"use server";

import { z } from "zod";

import { parseGstin } from "@/lib/gstin";
import { normalizeMobile } from "@/lib/phone";
import { prisma } from "@/lib/prisma";

const blankToNull = (s: string) => s.trim() || null;

const rfqSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(80),
  company: z.string().max(120).transform(blankToNull),
  phone: z.string().transform((s, ctx) => normalizeMobile(s) ?? (ctx.addIssue({ code: "custom", message: "Enter a valid 10-digit mobile number" }), z.NEVER)),
  email: z
    .string()
    .trim()
    .max(120)
    .transform(blankToNull)
    .pipe(z.email("Enter a valid email address").nullable()),
  gstin: z
    .string()
    .max(20)
    .transform((s, ctx) => {
      if (!s.trim()) return null;
      const g = parseGstin(s);
      if (!g.ok) {
        ctx.addIssue({ code: "custom", message: g.error });
        return z.NEVER;
      }
      return g.gstin;
    }),
  message: z.string().trim().min(10, "Tell us the products, quantities and delivery city (at least 10 characters)").max(2000),
});

export type RfqField = keyof z.input<typeof rfqSchema>;
export type RfqState = { ok: true; reference: string } | { ok: false; fieldErrors: Partial<Record<RfqField, string>>; values: Partial<Record<RfqField, string>> } | null;

/** "Bulk Orders? Get Custom Quotes" (SPEC §2 /rfq): validated with zod and saved to the Rfq table. */
export async function submitRfqAction(_prev: RfqState, form: FormData): Promise<RfqState> {
  const values = Object.fromEntries((["name", "company", "phone", "email", "gstin", "message"] as const).map((k) => [k, String(form.get(k) ?? "")])) as Record<RfqField, string>;

  // Honeypot: real people never see or fill the "website" field. Pretend success for bots.
  if (String(form.get("website") ?? "")) return { ok: true, reference: "RFQ" };

  const parsed = rfqSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<RfqField, string>> = {};
    for (const issue of parsed.error.issues) fieldErrors[issue.path[0] as RfqField] ??= issue.message;
    return { ok: false, fieldErrors, values };
  }
  const rfq = await prisma.rfq.create({ data: parsed.data, select: { id: true } });
  return { ok: true, reference: `RFQ-${rfq.id.slice(-6).toUpperCase()}` };
}
