import { describe, expect, it } from "vitest";

import { stateForPincode, supplyTypeFor } from "./gst-state";

describe("stateForPincode", () => {
  it("knows Noida, Lucknow and the 20–28 UP zones", () => {
    expect(stateForPincode("201301")).toBe("Uttar Pradesh");
    expect(stateForPincode("226001")).toBe("Uttar Pradesh");
    expect(stateForPincode("282001")).toBe("Uttar Pradesh");
  });
  it("separates Uttarakhand and leaves split prefixes unknown", () => {
    expect(stateForPincode("248001")).toBe("Uttarakhand");
    expect(stateForPincode("263139")).toBe("Uttarakhand");
    expect(stateForPincode("247667")).toBeNull();
    expect(stateForPincode("160017")).toBeNull();
  });
  it("maps other states", () => {
    expect(stateForPincode("110001")).toBe("Delhi");
    expect(stateForPincode("122001")).toBe("Haryana");
    expect(stateForPincode("400001")).toBe("Maharashtra");
    expect(stateForPincode("403001")).toBe("Goa");
    expect(stateForPincode("560001")).toBe("Karnataka");
    expect(stateForPincode("500001")).toBe("Telangana");
    expect(stateForPincode("793001")).toBe("Meghalaya");
    expect(stateForPincode("834001")).toBe("Jharkhand");
  });
  it("rejects invalid PINs", () => {
    expect(stateForPincode("012345")).toBeNull();
    expect(stateForPincode("20130")).toBeNull();
  });
});

describe("supplyTypeFor", () => {
  it("is intra-state only for Uttar Pradesh", () => {
    expect(supplyTypeFor("Uttar Pradesh")).toBe("INTRA");
    expect(supplyTypeFor("Delhi")).toBe("INTER");
    expect(supplyTypeFor(null)).toBeNull();
  });
});
