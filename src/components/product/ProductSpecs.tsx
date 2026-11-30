import type { ProductDetail } from "@/lib/queries/catalog";

import { ClampText, SpecsTable } from "./Expandable";

/**
 * DESIGN.md §9.6 "About This Product" (23-pdp-specs.png): 18/24 500 heading over a 1px rule,
 * "Product Specifications" (16/500) table, then "Product Details" (16/500) with the description.
 * The table leads with Brand (linked, as on Moglix) and ends with the trade fields B2B buyers ask for.
 */
export function ProductSpecs({ p }: { p: ProductDetail }) {
  const rows = [
    { label: "Brand", value: p.brand.name, href: `/brands/${p.brand.slug}` },
    ...p.specs,
    { label: "Item Code (SKU)", value: p.sku },
    { label: "HSN Code", value: p.hsnCode },
    { label: "GST Rate", value: `${p.gstRate}%` },
    { label: "Sold As", value: p.unit },
    ...(p.moq > 1 ? [{ label: "Minimum Order Quantity", value: String(p.moq) }] : []),
    ...(p.warrantyMonths ? [{ label: "Warranty", value: `${p.warrantyMonths} months` }] : []),
  ];

  return (
    <section aria-labelledby="about-title">
      <h2 id="about-title" className="border-b border-line pb-2.5 text-lg leading-6 font-medium text-ink-900">
        About This Product
      </h2>
      <h3 className="mt-5 mb-2.5 text-base leading-6 font-medium text-ink-900">Product Specifications</h3>
      <SpecsTable rows={rows} caption={`${p.name} specifications`} />
      <h3 className="mt-6 mb-2 text-base leading-6 font-medium text-ink-900">Product Details</h3>
      <ClampText text={p.description} />
    </section>
  );
}
