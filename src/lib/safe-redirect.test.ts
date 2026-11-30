import { describe, expect, it } from "vitest";

import { safeCallbackPath } from "./safe-redirect";

describe("safeCallbackPath", () => {
  it("keeps same-origin paths", () => {
    expect(safeCallbackPath("/checkout")).toBe("/checkout");
    expect(safeCallbackPath("/c/drills?brand=bosch")).toBe("/c/drills?brand=bosch");
  });
  it("rejects other origins and junk", () => {
    expect(safeCallbackPath("//evil.com")).toBe("/");
    expect(safeCallbackPath("/\\evil.com")).toBe("/");
    expect(safeCallbackPath("https://evil.com")).toBe("/");
    expect(safeCallbackPath(undefined, "/cart")).toBe("/cart");
  });
});
