import { beforeEach, describe, expect, it } from "vitest";
import { selectCartCount, useCartStore } from "./cart";

const drill = { productId: "p1", slug: "bosch-gsb-550", name: "Bosch GSB 550", price: 2999, imageUrl: "/images/products/TS-DRL-BOS-GSB550.webp" };
const tape = { productId: "p2", slug: "stanley-tape", name: "Stanley Tape", price: 299, imageUrl: "/images/products/TS-MTP-STA-5MX19.webp" };

describe("cart store", () => {
  beforeEach(() => useCartStore.getState().clear());

  it("adds items and merges quantities for the same product", () => {
    const { add } = useCartStore.getState();
    add(drill);
    add(drill, 2);
    add(tape, 5);
    expect(useCartStore.getState().items).toHaveLength(2);
    expect(selectCartCount(useCartStore.getState())).toBe(8);
  });

  it("removes an item when its quantity is set to 0", () => {
    const { add, setQty } = useCartStore.getState();
    add(drill);
    setQty("p1", 0);
    expect(useCartStore.getState().items).toEqual([]);
  });
});
