import { describe, expect, it } from "vitest";

import { gstinCheckChar, parseGstin } from "./gstin";

describe("parseGstin", () => {
  it("accepts a valid GSTIN, normalising case and spaces, and returns its state", () => {
    expect(parseGstin(" 27aapfu0939f1zv ")).toEqual({ ok: true, gstin: "27AAPFU0939F1ZV", state: "Maharashtra" });
  });
  it("accepts a generated Uttar Pradesh GSTIN", () => {
    const first14 = "09AABCT1332L1Z";
    expect(parseGstin(first14 + gstinCheckChar(first14))).toMatchObject({ ok: true, state: "Uttar Pradesh" });
  });
  it("rejects a wrong check character, bad format and unknown state codes", () => {
    expect(parseGstin("27AAPFU0939F1ZA")).toMatchObject({ ok: false });
    expect(parseGstin("27AAPFU0939F1Z")).toMatchObject({ ok: false, error: "Enter a valid 15-character GSTIN" });
    const bad = "99AAPFU0939F1Z";
    expect(parseGstin(bad + gstinCheckChar(bad))).toMatchObject({ ok: false, error: "GSTIN state code is not valid" });
  });
});
