import { StoreHydrator } from "@/components/StoreHydrator";
import { CategoryRail } from "@/components/layout/CategoryRail";
import { Header } from "@/components/layout/Header";
import { PromoStrip } from "@/components/layout/PromoStrip";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <StoreHydrator />
      <PromoStrip />
      <Header />
      <CategoryRail />
      {children}
    </>
  );
}
