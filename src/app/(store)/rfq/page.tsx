import { BadgePercent, ReceiptIndianRupee, Truck } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { getProduct } from "@/lib/queries/catalog";

import { RfqForm } from "./RfqForm";

export const metadata: Metadata = {
  title: "Bulk Orders? Get Custom Quotes – Tools Solutions",
  description: "Request a quote for bulk industrial tools: GST invoice, tiered pricing and pan-India delivery from Tools Solutions, Noida.",
};

/** /rfq (SPEC §2, DESIGN.md §10.6). `?product=slug` (from the PDP offers box) prefills the request. */
export default function RfqPage(props: PageProps<"/rfq">) {
  return (
    <main data-section="rfq" className="bg-surface-muted pb-10">
      <div className="mx-auto grid w-full max-w-[1000px] gap-4 px-4 py-6 md:grid-cols-[1fr_280px]">
        <section aria-labelledby="rfq-h" className="rounded-md bg-white p-[15px] sm:p-5">
          <h1 id="rfq-h" className="text-lg leading-6 font-medium text-ink-900">
            Bulk Orders? Get Custom Quotes
          </h1>
          <p className="mt-1 mb-5 text-sm text-ink-500">Tell us what you need and our team will get back to you with a quote.</p>
          <Suspense fallback={<RfqForm defaultMessage="" />}>
            <Prefilled searchParams={props.searchParams} />
          </Suspense>
        </section>
        <aside aria-label="Why request a quote" className="self-start rounded-md bg-white p-[15px] sm:p-5">
          <ul className="flex flex-col gap-4 text-sm leading-5 text-ink-700">
            <li className="flex gap-3">
              <BadgePercent aria-hidden size={20} className="shrink-0 text-brand-600" />
              Pricing below our listed bulk tiers for large quantities
            </li>
            <li className="flex gap-3">
              <ReceiptIndianRupee aria-hidden size={20} className="shrink-0 text-brand-600" />
              GST invoice for input tax credit
            </li>
            <li className="flex gap-3">
              <Truck aria-hidden size={20} className="shrink-0 text-brand-600" />
              Ships from Noida with pan-India delivery
            </li>
          </ul>
        </aside>
      </div>
    </main>
  );
}

async function Prefilled({ searchParams }: Pick<PageProps<"/rfq">, "searchParams">) {
  const raw = (await searchParams).product;
  const slug = typeof raw === "string" && /^[a-z0-9-]{1,200}$/.test(raw) ? raw : null;
  const p = slug ? await getProduct(slug) : null;
  return <RfqForm defaultMessage={p ? `${p.name} (SKU ${p.sku})\nQuantity: \nDelivery city: ` : ""} />;
}
