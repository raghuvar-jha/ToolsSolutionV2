import { SessionProvider } from "next-auth/react";

import { CartSync } from "@/components/CartSync";
import { StoreHydrator } from "@/components/StoreHydrator";
import { CategoryRail } from "@/components/layout/CategoryRail";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { PromoStrip } from "@/components/layout/PromoStrip";
import { ValueProps } from "@/components/layout/ValueProps";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";

export default function StoreLayout({ children }: LayoutProps<"/">) {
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
