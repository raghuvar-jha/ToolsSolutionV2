import { site } from "./site";

type JsonLd = Record<string, unknown>;

/**
 * Serialises JSON-LD for a <script type="application/ld+json">. "<" is escaped so seeded or
 * user-supplied strings can never close the script tag.
 */
export function jsonLdString(data: JsonLd | JsonLd[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * Home JSON-LD (SPEC §7): Organization plus WebSite with a SearchAction for the sitelinks search
 * box. Contact details are included only when configured (site.ts). The logo is added once the
 * client's logo file exists (see components/layout/Logo.tsx).
 */
export function homeJsonLd(): JsonLd {
  const orgId = `${site.url}/#organization`;
  const contactPoint = [
    site.supportEmail && { "@type": "ContactPoint", contactType: "customer support", email: site.supportEmail, areaServed: "IN", availableLanguage: ["en", "hi"] },
    site.whatsappNumber && { "@type": "ContactPoint", contactType: "sales", telephone: `+${site.whatsappNumber}`, areaServed: "IN" },
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": orgId,
        name: site.name,
        url: site.url,
        address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: site.region, addressCountry: "IN" },
        ...(contactPoint.length > 0 && { contactPoint }),
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: site.name,
        url: site.url,
        inLanguage: "en-IN",
        publisher: { "@id": orgId },
        potentialAction: {
          "@type": "SearchAction",
          target: { "@type": "EntryPoint", urlTemplate: `${site.url}/search?q={search_term_string}` },
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
}

export type Crumb = { name: string; href?: string };

/** BreadcrumbList for PLP / PDP (SPEC §7). Items without an href (the current page) get no `item`. */
export function breadcrumbJsonLd(crumbs: Crumb[]): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href && { item: `${site.url}${c.href}` }),
    })),
  };
}

type ProductLd = {
  slug: string;
  sku: string;
  name: string;
  description: string;
  price: number;
  mrp: number;
  stock: number;
  moq: number;
  hsnCode: string;
  ratingAvg: number;
  ratingCount: number;
  brand: { name: string };
  category: { name: string };
  images: { url: string }[];
  priceTiers: { minQty: number; price: number }[];
};

/**
 * PDP JSON-LD (SPEC §7): Product + Offer (+ AggregateRating when rated). Bulk tiers become extra
 * offers with an `eligibleQuantity` minimum. Prices are INR, GST inclusive.
 */
export function productJsonLd(p: ProductLd): JsonLd {
  const url = `${site.url}/p/${p.slug}`;
  const seller = { "@type": "Organization", name: site.name, "@id": `${site.url}/#organization` };
  const availability = p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock";
  const offer = (price: number, minQty: number) => ({
    "@type": "Offer",
    url,
    priceCurrency: "INR",
    price,
    availability,
    itemCondition: "https://schema.org/NewCondition",
    seller,
    ...(minQty > 1 && { eligibleQuantity: { "@type": "QuantitativeValue", minValue: minQty } }),
  });

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: p.name,
    sku: p.sku,
    description: p.description,
    url,
    category: p.category.name,
    brand: { "@type": "Brand", name: p.brand.name },
    ...(p.images.length > 0 && { image: p.images.map((i) => `${site.url}${i.url}`) }),
    additionalProperty: [{ "@type": "PropertyValue", name: "HSN Code", value: p.hsnCode }],
    offers: [offer(p.price, p.moq), ...p.priceTiers.map((t) => offer(t.price, t.minQty))],
    ...(p.ratingCount > 0 && {
      aggregateRating: { "@type": "AggregateRating", ratingValue: p.ratingAvg, reviewCount: p.ratingCount, bestRating: 5, worstRating: 1 },
    }),
  };
}
