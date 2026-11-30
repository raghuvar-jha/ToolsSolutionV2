"use client";

import { Check, ShoppingCart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { type CartItem, useCartStore } from "@/lib/stores/cart";

type Props = { product: Omit<CartItem, "qty">; moq: number };

/** Hover actions from 07b-product-card-hover.png: outlined add-to-cart square + filled BUY NOW. */
export function AddToCartActions({ product, moq }: Props) {
  const add = useCartStore((s) => s.add);
  const router = useRouter();
  const [added, setAdded] = useState(false);

  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => {
          add(product, moq);
          setAdded(true);
          setTimeout(() => setAdded(false), 1500);
        }}
        aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
        className="flex size-[35px] shrink-0 items-center justify-center rounded-sm border border-brand-600 bg-white text-brand-600 hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        {added ? <Check aria-hidden size={18} /> : <ShoppingCart aria-hidden size={18} />}
      </button>
      <button
        type="button"
        onClick={() => {
          add(product, moq);
          router.push("/cart");
        }}
        className="h-[35px] flex-1 rounded-sm bg-brand-600 text-[13px] font-bold text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1"
      >
        Buy now
      </button>
    </div>
  );
}
