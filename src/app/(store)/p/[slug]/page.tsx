import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { BulkTiers } from "@/components/product/BulkTiers";
import { BuyBox } from "@/components/product/BuyBox";
import { OffersBox } from "@/components/product/OffersBox";
import { ProductCard } from "@/components/product/ProductCard";
import { ProductCarousel } from "@/components/product/ProductCarousel";
import { ProductGallery } from "@/components/product/ProductGallery";
import { ProductReviews } from "@/components/product/ProductReviews";
import { ProductSpecs } from "@/components/product/ProductSpecs";
import { ProductSummary } from "@/components/product/ProductSummary";
import { QtyProvider } from "@/components/product/QtyContext";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { getProduct, getSimilarProducts } from "@/lib/queries/catalog";
import { breadcrumbJsonLd, jsonLdString, productJsonLd } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/p/[slug]">): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Product not found – Tools Solutions" };
  const image = p.images[0];
  return {
    title: `${p.name} – Tools Solutions`,
    description: p.shortDescription,
    alternates: { canonical: `/p/${p.slug}` },
    openGraph: { title: p.name, description: p.shortDescription, type: "website", ...(image && { images: [{ url: image.url, alt: image.alt }] }) },
  };
}

/** Product detail (SPEC §2, DESIGN.md §9). params are read inside Suspense (Cache Components). */
export default function ProductPage(props: PageProps<"/p/[slug]">) {
  return (
    <Suspense fallback={<PdpSkeleton />}>
      <ProductDetailView params={props.params} />
    </Suspense>
  );
}

async function ProductDetailView({ params }: Pick<PageProps<"/p/[slug]">, "params">) {
  const { slug } = await params;
  const p = await getProduct(slug);
  if (!p) notFound();
  const similar = await getSimilarProducts(p.id, p.category.id);

  const crumbs = [
    { name: "Home", href: "/" },
    ...(p.category.parent ? [{ name: p.category.parent.name, href: `/c/${p.category.parent.slug}` }] : []),
    { name: p.category.name, href: `/c/${p.category.slug}` },
    { name: p.name },
  ];
  const cartImage = p.images[0]?.url ?? "";

  return (
    <main data-section="product-detail" className="bg-surface-muted pb-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString([productJsonLd(p), breadcrumbJsonLd(crumbs)]) }} />
      <div className="mx-auto w-full max-w-[1440px] px-4">
        <Breadcrumb items={crumbs} />

        <QtyProvider moq={p.moq} stock={p.stock} price={p.price} tiers={p.priceTiers}>
          {/* §9.1 areas. base: one column · md: gallery left, info + buy box right · xl: gallery | info + specs | buy box. */}
          <div className="grid gap-2.5 [grid-template-areas:'gallery'_'info'_'buy'_'specs'_'reviews'] md:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] md:[grid-template-areas:'gallery_info'_'gallery_buy'_'specs_specs'_'reviews_reviews'] xl:grid-cols-[504px_minmax(0,1fr)_280px] xl:gap-0 xl:[grid-template-areas:'gallery_info_buy'_'gallery_specs_buy'_'reviews_reviews_.']">
            <div className="rounded-md bg-white px-[15px] py-2.5 [grid-area:gallery] xl:rounded-r-none xl:border-r xl:border-line">
              <div className="md:sticky md:top-20">
                <ProductGallery images={p.images} name={p.name} />
              </div>
            </div>

            <div className="rounded-md bg-white p-[15px] [grid-area:info] xl:rounded-none xl:rounded-tr-md">
              <ProductSummary p={p} />
              <BulkTiers tiers={p.priceTiers} mrp={p.mrp} unit={p.unit} />
              <OffersBox p={p} />
            </div>

            <div className="[grid-area:buy] xl:sticky xl:top-20 xl:ml-2.5 xl:self-start">
              <BuyBox
                product={{
                  id: p.id,
                  slug: p.slug,
                  name: p.name,
                  price: p.price,
                  mrp: p.mrp,
                  gstRate: p.gstRate,
                  stock: p.stock,
                  moq: p.moq,
                  unit: p.unit,
                  is24hr: p.is24hr,
                  imageUrl: cartImage,
                }}
              />
            </div>

            <div className="rounded-md bg-white p-[15px] [grid-area:specs] xl:rounded-none xl:rounded-br-md xl:pt-5">
              <ProductSpecs p={p} />
            </div>

            <div className="[grid-area:reviews] xl:mt-2.5">
              <ProductReviews p={p} />
            </div>
          </div>
        </QtyProvider>

        {similar.length > 0 && (
          <section data-section="similar-products" aria-labelledby="similar-title" className="mt-2.5 rounded-md bg-white p-[15px] pb-5">
            <h2 id="similar-title" className="mb-5 text-lg leading-6 font-medium text-ink-900">
              Similar Products
            </h2>
            <ProductCarousel label="Similar products" boxed>
              {similar.map((s) => (
                <ProductCard key={s.id} product={s} />
              ))}
            </ProductCarousel>
          </section>
        )}
      </div>
    </main>
  );
}

/** Suspense fallback with the §9.1 xl geometry, so the swap doesn't shift the page. */
function PdpSkeleton() {
  return (
    <main aria-busy className="bg-surface-muted pb-10">
      <span className="sr-only">Loading product…</span>
      <div className="mx-auto w-full max-w-[1440px] px-4">
        <div className="py-2.5">
          <div className="h-4 w-72 animate-pulse rounded-xs bg-line" />
        </div>
        <div className="grid gap-2.5 md:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] xl:grid-cols-[504px_minmax(0,1fr)_280px] xl:gap-0">
          <div className="aspect-square rounded-md bg-white p-[15px] xl:rounded-r-none">
            <div className="size-full animate-pulse rounded-sm bg-surface-muted" />
          </div>
          <div className="h-[640px] rounded-md bg-white p-[15px] xl:rounded-l-none">
            <div className="h-8 w-11/12 animate-pulse rounded-xs bg-surface-muted" />
            <div className="mt-3 h-8 w-2/3 animate-pulse rounded-xs bg-surface-muted" />
            <div className="mt-8 h-9 w-40 animate-pulse rounded-xs bg-surface-muted" />
          </div>
          <div className="hidden h-[420px] rounded-md bg-white xl:ml-2.5 xl:block" />
        </div>
      </div>
    </main>
  );
}
