import { CircleUser, Search, Truck } from "lucide-react";
import Link from "next/link";

import { CartLink } from "./CartLink";
import { HeaderMenu } from "./HeaderMenu";
import { LocationPicker } from "./LocationPicker";
import { Logo } from "./Logo";

const action =
  "flex items-center gap-3 text-sm text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

function SearchBar({ className = "" }: { className?: string }) {
  return (
    <form action="/search" role="search" className={`flex h-10 ${className}`}>
      <input
        type="search"
        name="q"
        placeholder="Search Product, Category, Brand..."
        aria-label="Search products, categories and brands"
        autoComplete="off"
        className="h-full min-w-0 flex-1 rounded-l-md border border-r-0 border-line-strong bg-white px-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-500 focus:outline-none"
      />
      <button
        type="submit"
        aria-label="Search"
        className="flex h-full w-[60px] shrink-0 items-center justify-center rounded-r-md bg-brand-600 text-white hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
      >
        <Search aria-hidden size={20} />
      </button>
    </form>
  );
}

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
        <SearchBar className="ml-4 max-w-[564px] min-w-0 flex-1 lg:ml-0" />
        <div className="ml-auto flex items-center pl-6 xl:mr-[11px] xl:pl-0">
          <nav aria-label="Account" className="flex items-center gap-5 lg:gap-6 xl:gap-[50px]">
            <Link href="/login" className={action} aria-label="Login Now">
              <CircleUser aria-hidden size={22} />
              <span className="hidden lg:inline">Login Now</span>
            </Link>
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
        <SearchBar />
        <LocationPicker compact />
      </div>
    </header>
  );
}
