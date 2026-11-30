import { describe, expect, it } from "vitest";
import { highlightParts, splitLabel } from "./text";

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

describe("highlightParts", () => {
  const marked = (text: string, q: string) => highlightParts(text, q).map((p) => (p.match ? `[${p.text}]` : p.text)).join("");

  it("matches every token case-insensitively, anywhere", () => {
    expect(marked("Bosch GWS 600 Angle Grinder", "gws bos")).toBe("[Bos]ch [GWS] 600 Angle Grinder");
  });
  it("prefers the longest token and merges adjacent matches", () => {
    expect(marked("Stanley Powerlock Tape", "pow power lock")).toBe("Stanley [Powerlock] Tape");
  });
  it("highlights every occurrence", () => {
    expect(marked("Drill Bit Set for Drills", "drill")).toBe("[Drill] Bit Set for [Drill]s");
  });
  it("ignores punctuation and regex characters in the query", () => {
    expect(marked("KPT 38x50mm (TCT)", "(tct) .*")).toBe("KPT 38x50mm ([TCT])");
  });
  it("returns the text unmarked when the query has no tokens", () => {
    expect(highlightParts("Bosch", "  -- ")).toEqual([{ text: "Bosch", match: false }]);
  });
  it("keeps the text intact", () => {
    const text = "Magicut 22x50mm HSS Annular Cutter";
    expect(highlightParts(text, "hss cut").map((p) => p.text).join("")).toBe(text);
  });
});
