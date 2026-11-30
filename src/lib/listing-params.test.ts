import { describe, expect, it } from "vitest";

import { listingHref, toggle } from "./listing";
import { parseListingParams, parseSearchQuery } from "./listing-params";

describe("parseListingParams", () => {
  it("returns defaults for an empty query", () => {
    expect(parseListingParams({})).toEqual({ brands: [], prices: [], rating: null, inStock: false, category: null, sort: "popularity", page: 1 });
    expect(parseListingParams({}, { isSearch: true }).sort).toBe("relevance");
  });

  it("accepts comma-joined and repeated multi-values, de-duplicated", () => {
    const f = parseListingParams({ brand: ["bosch,makita", "bosch"], price: "1-500,10001-" });
    expect(f.brands).toEqual(["bosch", "makita"]);
    expect(f.prices).toEqual(["1-500", "10001-"]);
  });

  it("drops each invalid field on its own", () => {
    const f = parseListingParams({ brand: "Bad Slug!", price: "1-999", rating: "5", stock: "yes", page: "-2", sort: "cheapest" });
    expect(f).toEqual({ brands: [], prices: [], rating: null, inStock: false, category: null, sort: "popularity", page: 1 });
  });

  it("parses rating, stock, page and sort", () => {
    const f = parseListingParams({ rating: "4", stock: "1", page: ["3", "9"], sort: "price-asc" });
    expect(f).toMatchObject({ rating: 4, inStock: true, page: 3, sort: "price-asc" });
  });

  it("only allows relevance on search and category where allowed", () => {
    expect(parseListingParams({ sort: "relevance" }).sort).toBe("popularity");
    expect(parseListingParams({ category: "drills" }).category).toBeNull();
    expect(parseListingParams({ category: "drills" }, { allowCategory: true }).category).toBe("drills");
  });
});

describe("parseSearchQuery", () => {
  it("trims, takes the first value and caps at 64 characters", () => {
    expect(parseSearchQuery({ q: "  drill  " })).toBe("drill");
    expect(parseSearchQuery({ q: ["a", "b"] })).toBe("a");
    expect(parseSearchQuery({ q: "x".repeat(80) })).toHaveLength(64);
    expect(parseSearchQuery({})).toBe("");
  });
});

describe("listingHref", () => {
  const base = parseListingParams({});
  it("omits defaults", () => {
    expect(listingHref("/c/drills", base)).toBe("/c/drills");
  });
  it("round-trips through the parser", () => {
    const f = { ...base, brands: ["makita", "bosch"], prices: ["10001-", "1-500"] as const, rating: 4 as const, inStock: true, sort: "price-desc" as const, page: 2 };
    const href = listingHref("/c/drills", { ...f, prices: [...f.prices] });
    expect(href).toBe("/c/drills?brand=bosch%2Cmakita&price=1-500%2C10001-&rating=4&stock=1&sort=price-desc&page=2");
    const sp = Object.fromEntries(new URL(href, "http://x").searchParams);
    expect(parseListingParams(sp)).toEqual({ ...f, brands: ["bosch", "makita"], prices: ["1-500", "10001-"] });
  });
  it("keeps extra params and the search default sort", () => {
    expect(listingHref("/search", parseListingParams({}, { isSearch: true }), { isSearch: true, extra: { q: "drill" } })).toBe("/search?q=drill");
  });
});

describe("toggle", () => {
  it("adds and removes", () => {
    expect(toggle(["a"], "b")).toEqual(["a", "b"]);
    expect(toggle(["a", "b"], "a")).toEqual(["b"]);
  });
});
