import { describe, expect, it } from "vitest";
import { cityForPincode } from "./pincode";
import { pincodeSchema } from "./pincode-schema";

describe("pincodeSchema", () => {
  it.each(["110006", "201301", " 560001 "])("accepts %s", (pin) => {
    expect(pincodeSchema.safeParse(pin).success).toBe(true);
  });
  it.each(["011006", "12345", "1234567", "11000a", ""])("rejects %s", (pin) => {
    expect(pincodeSchema.safeParse(pin).success).toBe(false);
  });
});

describe("cityForPincode", () => {
  it("maps known sorting districts", () => {
    expect(cityForPincode("201301")).toBe("Noida");
    expect(cityForPincode("110006")).toBe("Delhi");
    expect(cityForPincode("641018")).toBe("Coimbatore");
  });
  it("returns null for areas outside the city list", () => {
    expect(cityForPincode("799001")).toBeNull();
  });
});
