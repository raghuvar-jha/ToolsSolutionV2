import { describe, expect, it } from "vitest";

import { maskMobile, normalizeMobile } from "./phone";

describe("normalizeMobile", () => {
  it("accepts 10-digit mobiles with optional prefixes", () => {
    expect(normalizeMobile("9876543210")).toBe("9876543210");
    expect(normalizeMobile("+91 98765-43210")).toBe("9876543210");
    expect(normalizeMobile("09876543210")).toBe("9876543210");
  });
  it("rejects landlines and short numbers", () => {
    expect(normalizeMobile("1204567890")).toBeNull();
    expect(normalizeMobile("98765")).toBeNull();
  });
  it("masks", () => {
    expect(maskMobile("9876543210")).toBe("98•••••210");
  });
});
