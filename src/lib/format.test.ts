import { describe, expect, it } from "vitest";
import { discountPct, formatINR } from "./format";

describe("formatINR", () => {
  it.each([
    [0, "₹0"],
    [9, "₹9"],
    [639, "₹639"],
    [1299, "₹1,299"],
    [2100, "₹2,100"],
    [48999, "₹48,999"],
    [100000, "₹1,00,000"],
    [1234567, "₹12,34,567"],
    [123456789, "₹12,34,56,789"],
  ])("formats %d as %s with Indian grouping", (amount, expected) => {
    expect(formatINR(amount)).toBe(expected);
  });

  it("omits decimals when they are zero", () => {
    expect(formatINR(1299.0)).toBe("₹1,299");
    expect(formatINR(1299.001)).toBe("₹1,299");
  });

  it("shows two decimals when paise are non-zero", () => {
    expect(formatINR(1299.5)).toBe("₹1,299.50");
    expect(formatINR(100000.75)).toBe("₹1,00,000.75");
    expect(formatINR(0.05)).toBe("₹0.05");
  });

  it("rounds to the nearest paisa", () => {
    expect(formatINR(1299.999)).toBe("₹1,300");
    expect(formatINR(1.005 + 0.001)).toBe("₹1.01");
  });

  it("puts the minus sign before the rupee symbol", () => {
    expect(formatINR(-4000)).toBe("-₹4,000");
    expect(formatINR(-0)).toBe("₹0");
  });

  it("rejects non-finite input", () => {
    expect(() => formatINR(Number.NaN)).toThrow(RangeError);
    expect(() => formatINR(Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });
});

describe("discountPct", () => {
  it("rounds (mrp - price) / mrp * 100", () => {
    expect(discountPct(2100, 639)).toBe(70); // 69.57 → 70
    expect(discountPct(2060, 639)).toBe(69); // 68.98 → 69
    expect(discountPct(1000, 920)).toBe(8);
    expect(discountPct(200, 101)).toBe(50); // 49.5 → 50
  });

  it("returns 0 when there is no discount", () => {
    expect(discountPct(1299, 1299)).toBe(0);
    expect(discountPct(1000, 1200)).toBe(0);
  });

  it("returns 0 for a non-positive MRP", () => {
    expect(discountPct(0, 0)).toBe(0);
    expect(discountPct(-100, 50)).toBe(0);
  });
});
