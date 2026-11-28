import { describe, expect, it } from "vitest";
import { splitLabel } from "./text";

describe("splitLabel", () => {
  it.each([
    ["24 hrs Delivery", ["24 hrs", "Delivery"]],
    ["Safety Supplies", ["Safety", "Supplies"]],
    ["Measuring & Inspection", ["Measuring &", "Inspection"]],
    ["Clamping & Workholding", ["Clamping &", "Workholding"]],
    ["TS Express", ["TS", "Express"]],
    ["Welding", ["Welding"]],
  ])("%s", (label, lines) => {
    expect(splitLabel(label)).toEqual(lines);
  });
});
