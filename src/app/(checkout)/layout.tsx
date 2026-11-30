import { SessionProvider } from "next-auth/react";

import { CartSync } from "@/components/CartSync";
import { CheckoutHeader } from "@/components/checkout/CheckoutHeader";
import { StoreHydrator } from "@/components/StoreHydrator";

/** Cart and checkout (DESIGN.md §10.2): minimal header, grey page, no rail or footer (30-cart.png). */
export default function CheckoutLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionProvider>
      <StoreHydrator />
      <CartSync />
      <CheckoutHeader />
      <div className="flex-1 bg-surface-muted">{children}</div>
    </SessionProvider>
  );
}
