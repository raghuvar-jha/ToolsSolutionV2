import { describe, expect, it } from "vitest";

import { gstSplit } from "./gst";

describe("gstSplit", () => {
  it("splits an 18% inclusive price into taxable value and GST that add back up", () => {
    expect(gstSplit(2958, 18)).toEqual({ base: 2507, gst: 451 });
    expect(gstSplit(1180, 18)).toEqual({ base: 1000, gst: 180 });
  });
  it("handles 12%, 5% and 0%", () => {
    expect(gstSplit(1120, 12)).toEqual({ base: 1000, gst: 120 });
    expect(gstSplit(105, 5)).toEqual({ base: 100, gst: 5 });
    expect(gstSplit(500, 0)).toEqual({ base: 500, gst: 0 });
  });
});
