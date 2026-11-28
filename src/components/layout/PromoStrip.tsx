import Link from "next/link";

import { Logo } from "./Logo";

/** DESIGN.md §5.1: business promo strip above the header. Desktop and tablet only. */
export function PromoStrip() {
  return (
    <div data-section="promo-strip" className="bg-brand-gradient hidden h-10 md:block">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-center px-4 text-white">
        <div className="flex shrink-0 items-center gap-[6px]">
          <Logo tone="light" />
          <span className="text-sm font-medium">Business</span>
        </div>
        <p className="ml-3 min-w-0 truncate text-sm">
          Smart Procurement for Industry. Bulk Pricing. GST Invoices. Pan-India Delivery.
        </p>
        <Link
          href="/rfq"
          className="ml-12 inline-flex h-[30px] shrink-0 items-center rounded-sm bg-white px-5 text-sm font-medium text-brand-700 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          Explore TS Business
        </Link>
      </div>
    </div>
  );
}
