import { SessionProvider } from "next-auth/react";

import { CartSync } from "@/components/CartSync";
import { StoreHydrator } from "@/components/StoreHydrator";

import { CategoryRail } from "./CategoryRail";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { PromoStrip } from "./PromoStrip";
import { ValueProps } from "./ValueProps";
import { WhatsAppFab } from "./WhatsAppFab";

/**
 * The storefront chrome (DESIGN.md §1 rows 1–3 and 16–17). Used by the (store) layout and by the root
 * not-found page, which renders outside every route group's layout for unmatched URLs.
 */
export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <StoreHydrator />
      <CartSync />
      <PromoStrip />
      <Header />
      <CategoryRail />
      {children}
      <ValueProps />
      <Footer />
      <WhatsAppFab />
    </SessionProvider>
  );
}
