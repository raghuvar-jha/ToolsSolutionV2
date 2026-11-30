import { BadgeCheck, BadgeIndianRupee, Headset, ShieldCheck, Truck } from "lucide-react";

import { Logo } from "@/components/layout/Logo";

const BADGES = [
  { icon: BadgeIndianRupee, label: ["Great", "Value"] },
  { icon: ShieldCheck, label: ["Secure", "Payments"] },
  { icon: BadgeCheck, label: ["Buyer", "Protection"] },
  { icon: Truck, label: ["Nationwide", "Delivery"] },
  { icon: Headset, label: ["365 Days", "Help Desk"] },
] as const;

/**
 * DESIGN.md §10.2 (30-cart.png top): cart and checkout drop the shop chrome for a 60px white bar with
 * the logo and five trust badges (20px icon in a surface-muted square + 2-line 10px label, 1px line
 * dividers). Badges hide below md.
 */
export function CheckoutHeader() {
  return (
    <header data-section="checkout-header" className="sticky top-0 z-40 bg-white shadow-rail">
      <div className="mx-auto flex h-[60px] w-full max-w-[1440px] items-center justify-between px-4">
        <Logo className="w-[110px] shrink-0" />
        <ul className="hidden items-center md:flex">
          {BADGES.map(({ icon: Icon, label }, i) => (
            <li key={label.join(" ")} className={`flex items-center gap-2 px-4 last:pr-0 ${i > 0 ? "border-l border-line" : ""}`}>
              <span className="flex size-[22px] items-center justify-center rounded-xs bg-surface-muted text-ink-600">
                <Icon aria-hidden size={14} />
              </span>
              <span className="text-[10px] leading-3 text-ink-700">
                {label[0]}
                <br />
                {label[1]}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
