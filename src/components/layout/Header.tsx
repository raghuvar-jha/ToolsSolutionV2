import { Truck } from "lucide-react";
import Link from "next/link";

import { AccountMenu } from "./AccountMenu";
import { CartLink } from "./CartLink";
import { HeaderMenu } from "./HeaderMenu";
import { LocationPicker } from "./LocationPicker";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

const action =
  "flex items-center gap-3 text-sm text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

/**
 * DESIGN.md §5.2. Sticky under the promo strip, which scrolls away.
 * Breakpoints: <md two rows (logo + cart + menu, then search and location);
 * md icons only; lg adds Login/Cart labels; xl matches the 1440 reference.
 */
export function Header() {
  return (
    <header data-section="header" className="sticky top-0 z-40 border-b border-line bg-white shadow-rail">
      {/* Desktop and tablet: single 64px row */}
      <div className="mx-auto hidden h-16 w-full max-w-[1440px] items-center px-4 md:flex">
        <Logo className="w-[110px] shrink-0" />
        <div className="ml-4 shrink-0 lg:w-[178px]">
          <LocationPicker />
        </div>
        <SearchBox className="ml-4 max-w-[564px] min-w-0 flex-1 lg:ml-0" />
        <div className="ml-auto flex items-center pl-6 xl:mr-[11px] xl:pl-0">
          <nav aria-label="Account" className="flex items-center gap-5 lg:gap-6 xl:gap-[50px]">
            <AccountMenu className={action} labelClassName="hidden lg:inline" />
            <Link href="/track-order" className={action} aria-label="Track Order">
              <Truck aria-hidden size={22} />
              <span className="hidden xl:inline">Track Order</span>
            </Link>
            <CartLink labelClassName="hidden lg:inline" />
          </nav>
          <div className="ml-3 lg:ml-5 xl:ml-[37px]">
            <HeaderMenu />
          </div>
        </div>
      </div>

      {/* Mobile: logo + cart + menu, then full-width search and location */}
      <div className="px-4 md:hidden">
        <div className="flex h-14 items-center">
          <Logo />
          <div className="ml-auto flex items-center gap-4">
            <CartLink labelClassName="sr-only" />
            <HeaderMenu />
          </div>
        </div>
        <SearchBox />
        <LocationPicker compact />
      </div>
    </header>
  );
}
