import Link from "next/link";

import { getRailCategories, type RailCategory } from "@/lib/queries/home";
import { splitLabel } from "@/lib/text";

import { RailIcon } from "./RailIcon";

function NewBadge() {
  return (
    <span className="absolute -top-[3px] -right-[3px] flex h-[11px] w-6 items-center justify-center rounded-xs bg-new-badge text-[8px] leading-none font-bold text-ink-900">
      NEW
    </span>
  );
}

function Label({ name, className = "" }: { name: string; className?: string }) {
  const lines = splitLabel(name);
  return (
    <span className={`text-center font-medium ${className}`}>
      {lines[0]}
      {lines[1] && (
        <>
          <br />
          {lines[1]}
        </>
      )}
    </span>
  );
}

const MEGA_COLUMNS = 5;

/** Distributes children across the 5 mega-menu columns (DESIGN.md §5.3), stacking extras below. */
function columns<T>(items: T[]): T[][] {
  const cols: T[][] = Array.from({ length: MEGA_COLUMNS }, () => []);
  items.forEach((item, i) => cols[i % MEGA_COLUMNS]?.push(item));
  return cols;
}

/** Hover/focus panel listing the item's child categories and the brands stocked in each. */
function MegaMenu({ category }: { category: RailCategory }) {
  return (
    <div
      className="invisible absolute inset-x-0 top-full z-30 -translate-y-1 border-t border-line bg-white opacity-0 shadow-card-hover transition duration-[120ms] ease-out group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-hover:delay-75 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 motion-reduce:transition-none"
    >
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-5">
        {columns(category.children).map((group, col) => (
          <div key={col} className={`space-y-7 px-[22px] pt-5 pb-8 ${col % 2 === 1 ? "bg-page" : ""}`}>
            {group.map((child) => (
              <div key={child.slug}>
                <Link
                  href={`/c/${child.slug}`}
                  className="text-sm font-medium text-ink-900 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                >
                  {child.name}
                </Link>
                <ul className="mt-2.5 space-y-2">
                  {child.brands.map((b) => (
                    <li key={b.slug}>
                      <Link
                        href={`/c/${child.slug}?brand=${b.slug}`}
                        className="text-sm text-ink-600 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                      >
                        {b.name} {child.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="mx-auto w-full max-w-[1440px] px-[22px] pb-5">
        <Link
          href={`/c/${category.slug}`}
          className="text-sm font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          View all {category.name} ›
        </Link>
      </div>
    </div>
  );
}

/**
 * DESIGN.md §5.3. Desktop (lg+): 11 items spread across the container, each opening a
 * mega-menu on hover or keyboard focus. Below lg: a horizontally scrolling strip of 72px items.
 */
export async function CategoryRail() {
  const categories = await getRailCategories();

  return (
    <nav data-section="category-rail" aria-label="Shop by category" className="relative z-30 bg-white shadow-rail">
      {/* Desktop */}
      <ul className="mx-auto hidden h-[99px] w-full max-w-[1440px] justify-between px-4 lg:flex">
        {categories.map((c) => (
          <li key={c.slug} className="group h-full">
            <Link
              href={`/c/${c.slug}`}
              className="relative flex h-full flex-col items-center px-2 pt-[14px] text-ink-700 group-hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-inset xl:px-4"
            >
              <span className="relative flex size-8 items-center justify-center">
                <RailIcon slug={c.slug} src={c.iconUrl} />
                {c.isNew && <NewBadge />}
              </span>
              <Label name={c.name} className="mt-1.5 max-w-[140px] text-[13px] leading-4" />
              <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-600 opacity-0 group-hover:opacity-100" />
            </Link>
            {c.children.length > 0 && <MegaMenu category={c} />}
          </li>
        ))}
      </ul>

      {/* Mobile and tablet: horizontal scroll */}
      <ul className="flex snap-x gap-1 overflow-x-auto px-2 py-3 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => (
          <li key={c.slug} className="w-[72px] shrink-0 snap-start">
            <Link
              href={`/c/${c.slug}`}
              className="flex flex-col items-center text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <span className="relative flex size-8 items-center justify-center">
                <RailIcon slug={c.slug} src={c.iconUrl} />
                {c.isNew && <NewBadge />}
              </span>
              <Label name={c.name} className="mt-1.5 text-xs leading-4" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
