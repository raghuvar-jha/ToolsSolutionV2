"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";

import { selectCartCount, useCartStore } from "@/lib/stores/cart";

/** Header cart action with the brand-600 count badge (DESIGN.md §5.2). */
export function CartLink({ labelClassName = "" }: { labelClassName?: string }) {
  const count = useCartStore(selectCartCount);
  const badge = count > 99 ? "99+" : String(count);

  return (
    <Link
      href="/cart"
      aria-label={count ? `Cart, ${count} item${count === 1 ? "" : "s"}` : "Cart"}
      className="group flex items-center gap-3 text-sm text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      <span className="relative">
        <ShoppingCart aria-hidden size={22} />
        {count > 0 && (
          <span className="absolute -top-2 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] leading-none font-medium text-white tabular-nums">
            {badge}
          </span>
        )}
      </span>
      <span className={labelClassName}>Cart</span>
    </Link>
  );
}
