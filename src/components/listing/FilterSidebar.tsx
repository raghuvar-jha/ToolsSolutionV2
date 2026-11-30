"use client";

import { ChevronRight, Minus, Plus, Search, SlidersHorizontal, Star, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useTransition } from "react";

import { hasActiveFilters, type ListingFilters, listingHref, PRICE_BUCKETS, type PriceBucketId, type RatingMin, toggle } from "@/lib/listing";
import type { Facet } from "@/lib/queries/catalog";

export type CategoryNav = {
  /** Link up one level ("‹ Power Tools"), shown above the list on sub-category pages. */
  parent: { name: string; href: string } | null;
  items: { name: string; count: number; href: string; active: boolean }[];
};

type Props = {
  path: string;
  isSearch: boolean;
  extra?: Record<string, string>;
  filters: ListingFilters;
  categoryNav: CategoryNav | null;
  brands: Facet[];
  prices: { id: PriceBucketId; count: number }[];
  ratings: { min: RatingMin; count: number }[];
  inStock: number;
};

/**
 * DESIGN.md §8.2 (21-plp-filters.png): 242px white column of collapsible sections, Category · Price ·
 * Brand (with search) · Customer Rating · Availability. Every change navigates to the new URL (filters
 * live in search params, parsed server-side) and resets to page 1. Below lg the same panel is a drawer.
 */
export function FilterSidebar({ path, isSearch, extra, filters, categoryNav, brands, prices, ratings, inStock }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const go = (next: Partial<ListingFilters>) => {
    const href = listingHref(path, { ...filters, ...next, page: 1 }, { isSearch, extra });
    start(() => router.push(href, { scroll: false }));
  };

  // Drawer (below lg): focus the close button, close on Escape, lock page scroll.
  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const active = hasActiveFilters(filters);
  const activeCount = filters.brands.length + filters.prices.length + (filters.rating ? 1 : 0) + (filters.inStock ? 1 : 0) + (filters.category ? 1 : 0);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls={panelId}
        className="mb-3 flex h-10 items-center gap-2 self-start rounded-sm border border-line bg-white px-4 text-sm font-medium text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:hidden"
      >
        <SlidersHorizontal aria-hidden size={16} />
        Filters{activeCount > 0 && ` (${activeCount})`}
      </button>

      <div
        className={open ? "fixed inset-0 z-50 bg-ink-900/40 lg:static lg:z-auto lg:bg-transparent" : "hidden lg:block"}
        onClick={(e) => e.target === e.currentTarget && setOpen(false)}
      >
        <aside
          id={panelId}
          aria-label="Filters"
          aria-busy={pending}
          className={`overflow-y-auto bg-white transition-opacity lg:sticky lg:top-[80px] lg:max-h-[calc(100dvh-96px)] lg:w-[242px] lg:rounded-md ${open ? "h-full w-[min(320px,88vw)]" : ""} ${pending ? "opacity-60" : ""}`}
        >
          <div className="flex items-center justify-between border-b border-line px-[15px] py-3 lg:hidden">
            <p className="text-base font-medium text-ink-900">Filters</p>
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close filters"
              className="flex size-9 items-center justify-center rounded-sm text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <X aria-hidden size={20} />
            </button>
          </div>

          {active && (
            <div className="flex justify-end px-[15px] pt-3">
              <Link
                href={listingHref(path, { ...filters, brands: [], prices: [], rating: null, inStock: false, category: null, page: 1 }, { isSearch, extra })}
                scroll={false}
                className="text-xs font-medium text-brand-600 uppercase hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
              >
                Clear all
              </Link>
            </div>
          )}

          {categoryNav && (categoryNav.items.length > 0 || categoryNav.parent) && (
            <Section title="Category">
              <ul className="pb-1">
                {categoryNav.parent && (
                  <li>
                    <Link href={categoryNav.parent.href} className="flex items-center gap-1.5 py-[7px] text-sm text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                      <ChevronRight aria-hidden size={16} className="shrink-0 rotate-180" />
                      {categoryNav.parent.name}
                    </Link>
                  </li>
                )}
                {categoryNav.items.map((c) => (
                  <li key={c.href}>
                    <Link
                      href={c.href}
                      aria-current={c.active ? "true" : undefined}
                      scroll={false}
                      className={`flex items-center gap-1.5 py-[7px] text-sm hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${c.active ? "font-medium text-brand-600" : "text-ink-700"} ${categoryNav.parent ? "pl-4" : ""}`}
                    >
                      <ChevronRight aria-hidden size={16} className="shrink-0" />
                      <span className="min-w-0 flex-1 truncate">{c.name}</span>
                      <span className="text-ink-700">({c.count})</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Section>
          )}

          <Section title="Price">
            <ul>
              {PRICE_BUCKETS.map((b) => {
                const count = prices.find((p) => p.id === b.id)?.count ?? 0;
                return (
                  <Check
                    key={b.id}
                    label={b.label}
                    count={count}
                    checked={filters.prices.includes(b.id)}
                    onChange={() => go({ prices: toggle(filters.prices, b.id) })}
                  />
                );
              })}
            </ul>
          </Section>

          {brands.length > 0 && (
            <Section title="Brand">
              <BrandList brands={brands} selected={filters.brands} onToggle={(slug) => go({ brands: toggle(filters.brands, slug) })} />
            </Section>
          )}

          <Section title="Customer Rating">
            <ul>
              {ratings.map((r) => (
                <Check
                  key={r.min}
                  label={
                    <span className="inline-flex items-center gap-1">
                      {r.min}
                      <Star aria-hidden size={12} className="fill-star" strokeWidth={0} />
                      <span className="sr-only">stars</span> &amp; above
                    </span>
                  }
                  count={r.count}
                  checked={filters.rating === r.min}
                  onChange={() => go({ rating: filters.rating === r.min ? null : r.min })}
                />
              ))}
            </ul>
          </Section>

          <Section title="Availability" last>
            <ul>
              <Check label="Show in stock only" count={inStock} checked={filters.inStock} onChange={() => go({ inStock: !filters.inStock })} />
            </ul>
          </Section>
        </aside>
      </div>
    </>
  );
}

/** Collapsible filter group: 14/500 ink-900 heading with a −/+ toggle, 15px side padding, 1px line between groups. */
function Section({ title, children, last = false }: { title: string; children: React.ReactNode; last?: boolean }) {
  const [open, setOpen] = useState(true);
  const id = useId();
  return (
    <section className={`px-[15px] pt-[15px] pb-3 ${last ? "" : "border-b border-line"}`}>
      <h2>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={id}
          className="flex w-full items-center justify-between text-left text-sm font-medium text-ink-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {title}
          {open ? <Minus aria-hidden size={14} /> : <Plus aria-hidden size={14} />}
        </button>
      </h2>
      <div id={id} hidden={!open} className="mt-2">
        {children}
      </div>
    </section>
  );
}

/** Checkbox row: 15px box + 8px + 14 ink-700 label + "(n)" ink-500. Options with no matches are disabled unless checked. */
function Check({ label, count, checked, onChange }: { label: React.ReactNode; count: number; checked: boolean; onChange: () => void }) {
  const disabled = count === 0 && !checked;
  return (
    <li>
      <label className={`flex items-center gap-2 py-[6px] text-sm ${disabled ? "text-ink-400" : "cursor-pointer text-ink-700 hover:text-brand-600"}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={onChange}
          className="size-[15px] shrink-0 accent-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <span className="min-w-0 truncate">
          {label} <span className="text-ink-500">({count})</span>
        </span>
      </label>
    </li>
  );
}

/** Brand group: a search box (34 tall, radius-md) that narrows the list, then up to ~8 rows before the list scrolls. */
function BrandList({ brands, selected, onToggle }: { brands: Facet[]; selected: string[]; onToggle: (slug: string) => void }) {
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const shown = needle ? brands.filter((b) => b.name.toLowerCase().includes(needle)) : brands;
  return (
    <>
      <div className="relative mb-1.5">
        <Search aria-hidden size={16} className="pointer-events-none absolute top-[9px] left-2.5 text-ink-700" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search"
          aria-label="Search brands"
          className="h-[34px] w-full rounded-md border border-line pr-2 pl-9 text-[13px] text-ink-700 placeholder:text-ink-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
      </div>
      <ul className="max-h-[252px] overflow-y-auto">
        {shown.map((b) => (
          <Check key={b.slug} label={b.name} count={b.count} checked={selected.includes(b.slug)} onChange={() => onToggle(b.slug)} />
        ))}
        {shown.length === 0 && <li className="py-1.5 text-[13px] text-ink-500">No brands match “{q}”</li>}
      </ul>
    </>
  );
}
