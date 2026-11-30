import { describe, expect, it } from "vitest";

import { breadcrumbJsonLd, homeJsonLd, jsonLdString, productJsonLd } from "./seo";

describe("jsonLdString", () => {
  it("escapes < so a value cannot close the script tag", () => {
    const out = jsonLdString({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ name: "</script><script>alert(1)</script>" });
  });
});

describe("homeJsonLd", () => {
  const graph = homeJsonLd()["@graph"] as Record<string, unknown>[];
  const org = graph.find((n) => n["@type"] === "Organization")!;
  const web = graph.find((n) => n["@type"] === "WebSite")!;

  it("has an Organization and a WebSite that points to it", () => {
    expect(org["name"]).toBe("Tools Solutions");
    expect(web["publisher"]).toEqual({ "@id": org["@id"] });
  });
  it("declares a sitelinks SearchAction on /search?q=", () => {
    const action = web["potentialAction"] as { target: { urlTemplate: string }; "query-input": string };
    expect(action.target.urlTemplate).toMatch(/\/search\?q=\{search_term_string\}$/);
    expect(action["query-input"]).toBe("required name=search_term_string");
  });
  it("omits contact points that are not configured", () => {
    if (!process.env.NEXT_PUBLIC_SUPPORT_EMAIL && !process.env.NEXT_PUBLIC_WHATSAPP_NUMBER) expect(org).not.toHaveProperty("contactPoint");
  });
});

describe("breadcrumbJsonLd", () => {
  it("numbers items and links all but the current page", () => {
    const ld = breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Power Tools", href: "/c/power-tools" }, { name: "Drills" }]);
    const items = ld["itemListElement"] as Record<string, unknown>[];
    expect(items.map((i) => i["position"])).toEqual([1, 2, 3]);
    expect(items[1]?.["item"]).toBe("https://toolssolutions.in/c/power-tools");
    expect(items[2]).not.toHaveProperty("item");
  });
});

describe("productJsonLd", () => {
  const base = {
    slug: "bosch-gsb-550",
    sku: "TS-DRL-BOS-GSB550",
    name: "Bosch GSB 550 Professional 13mm 550W Impact Drill Machine",
    description: "550 W impact drill.",
    price: 2999,
    mrp: 4479,
    stock: 12,
    moq: 1,
    hsnCode: "8467",
    ratingAvg: 4.6,
    ratingCount: 240,
    brand: { name: "Bosch" },
    category: { name: "Drills" },
    images: [{ url: "/images/products/TS-DRL-BOS-GSB550.webp" }],
    priceTiers: [{ minQty: 10, price: 2879 }],
  };

  it("has an INR offer per price tier and an aggregate rating", () => {
    const ld = productJsonLd(base);
    const offers = ld["offers"] as Record<string, unknown>[];
    expect(offers).toHaveLength(2);
    expect(offers[0]).toMatchObject({ price: 2999, priceCurrency: "INR", availability: "https://schema.org/InStock" });
    expect(offers[0]).not.toHaveProperty("eligibleQuantity");
    expect(offers[1]).toMatchObject({ price: 2879, eligibleQuantity: { minValue: 10 } });
    expect(ld["aggregateRating"]).toMatchObject({ ratingValue: 4.6, reviewCount: 240 });
    expect(ld["image"]).toEqual(["https://toolssolutions.in/images/products/TS-DRL-BOS-GSB550.webp"]);
  });

  it("omits the rating when there are none and marks zero stock as out of stock", () => {
    const ld = productJsonLd({ ...base, ratingCount: 0, stock: 0 });
    expect(ld).not.toHaveProperty("aggregateRating");
    expect((ld["offers"] as Record<string, unknown>[])[0]?.["availability"]).toBe("https://schema.org/OutOfStock");
  });
});
