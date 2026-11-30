import { describe, expect, it } from "vitest";

import { computeTotals, unitPriceFor } from "./pricing";

describe("unitPriceFor", () => {
  const tiers = [
    { minQty: 10, price: 2879 },
    { minQty: 50, price: 2759 },
  ];
  it("picks the deepest reached tier", () => {
    expect(unitPriceFor(9, 2999, tiers)).toBe(2999);
    expect(unitPriceFor(10, 2999, tiers)).toBe(2879);
    expect(unitPriceFor(75, 2999, tiers)).toBe(2759);
    expect(unitPriceFor(3, 149, [])).toBe(149);
  });
});

describe("computeTotals", () => {
  const lines = [
    { qty: 1, unitPrice: 2958, mrp: 6170, gstRate: 18 },
    { qty: 3, unitPrice: 105, mrp: 120, gstRate: 5 },
  ];

  it("splits each line into taxable value and GST in paise", () => {
    const t = computeTotals(lines, "INTER");
    expect(t.lines[0]).toMatchObject({ lineTotal: 295800, taxable: 250678, gst: 45122 });
    expect(t.lines[1]).toMatchObject({ lineTotal: 31500, taxable: 30000, gst: 1500 });
    expect(t.subtotal).toBe(327300);
    expect(t.taxable + t.gst).toBe(t.subtotal);
    expect(t.itemsMrp).toBe(617000 + 36000);
    expect(t.discount).toBe(t.itemsMrp - t.subtotal);
    expect(t.units).toBe(4);
    expect(t.total).toBe(327300);
  });

  it("uses IGST for inter-state and CGST + SGST for Uttar Pradesh", () => {
    const inter = computeTotals(lines, "INTER");
    expect(inter).toMatchObject({ igst: 46622, cgst: 0, sgst: 0 });
    const intra = computeTotals(lines, "INTRA");
    expect(intra.igst).toBe(0);
    expect(intra.cgst + intra.sgst).toBe(46622);
    expect(intra.cgst).toBe(22561 + 750);
    expect(intra.sgst).toBe(22561 + 750);
  });

  it("gives the odd paisa to SGST and leaves the split empty when the state is unknown", () => {
    const odd = computeTotals([{ qty: 1, unitPrice: 101, mrp: 101, gstRate: 18 }], "INTRA");
    expect(odd.gst % 2).toBe(1);
    expect(odd.sgst - odd.cgst).toBe(1);
    const unknown = computeTotals(lines, null);
    expect(unknown).toMatchObject({ cgst: 0, sgst: 0, igst: 0, gst: 46622, supply: null });
  });

  it("never counts a negative discount when the price is above MRP", () => {
    expect(computeTotals([{ qty: 2, unitPrice: 500, mrp: 450, gstRate: 18 }], null).discount).toBe(0);
  });
});
