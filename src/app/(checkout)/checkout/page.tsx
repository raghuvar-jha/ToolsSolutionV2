import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { CheckoutFlow } from "@/components/checkout/CheckoutFlow";
import { testPaymentsEnabled } from "@/lib/payments";
import { getAddresses, getProfile } from "@/lib/queries/account";

export const metadata: Metadata = { title: "Checkout – Tools Solutions", robots: { index: false } };

/** /checkout (SPEC §2): signed-in only; the session read sits inside Suspense (Cache Components). */
export default function CheckoutPage() {
  return (
    <main data-section="checkout">
      <Suspense fallback={<div aria-busy className="mx-auto h-[70vh] max-w-[1440px] px-4 py-[15px]" />}>
        <CheckoutGate />
      </Suspense>
    </main>
  );
}

async function CheckoutGate() {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=%2Fcheckout");
  const [addresses, profile] = await Promise.all([getAddresses(session.user.id), getProfile(session.user.id)]);
  return (
    <CheckoutFlow
      addresses={addresses}
      phone={session.user.phone}
      profile={{ gstin: profile?.gstin ?? null, companyName: profile?.companyName ?? null }}
      testPayments={testPaymentsEnabled()}
    />
  );
}
