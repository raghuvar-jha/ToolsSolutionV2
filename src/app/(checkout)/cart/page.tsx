import type { Metadata } from "next";

import { CartView } from "@/components/checkout/CartView";

export const metadata: Metadata = { title: "Cart – Tools Solutions", robots: { index: false } };

/** /cart (SPEC §2): client page; prices, tiers, GST and stock are re-read from the server. */
export default function CartPage() {
  return (
    <main data-section="cart">
      <CartView />
    </main>
  );
}
