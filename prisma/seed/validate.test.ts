import { describe, expect, it } from "vitest";

import { discountPct, formatINR } from "../../src/lib/format";
import { products } from "./data/products";
import { mrpFor, slugify } from "./data/products/_define";
import { validateSeedData } from "./validate";

describe("seed data", () => {
  it("meets every docs/SPEC.md §5 rule", () => {
    expect(validateSeedData()).toEqual([]);
  });

  it("uses the storefront discount formula consistently", () => {
    for (const p of products) {
      const d = discountPct(p.mrp, p.price);
      expect(d, p.sku).toBeGreaterThanOrEqual(8);
      expect(d, p.sku).toBeLessThanOrEqual(69);
    }
  });

  it("formats seeded prices without decimals", () => {
    expect(products.every((p) => !formatINR(p.price).includes("."))).toBe(true);
  });
});

describe("mrpFor", () => {
  it("rounds to a value ending in 9 or 0 above the price", () => {
    expect(mrpFor(639, 0.69)).toBe(2060);
    expect(mrpFor(1449, 0.41)).toBe(2459);
    for (const [price, off] of [[149, 0.5], [999, 0.38], [47990, 0.1]] as const) {
      const mrp = mrpFor(price, off);
      expect(mrp).toBeGreaterThan(price);
      expect([0, 9]).toContain(mrp % 10);
    }
  });
});

describe("slugify", () => {
  it("makes URL-safe slugs from Moglix-style names", () => {
    expect(slugify("Black+Decker G720 100mm 820W Angle Grinder")).toBe("black-plus-decker-g720-100mm-820w-angle-grinder");
    expect(slugify("Taparia DEP-08 6-22mm Double Ended Spanner Set, 8 Pcs")).toBe("taparia-dep-08-6-22mm-double-ended-spanner-set-8-pcs");
  });
});
