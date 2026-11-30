"use client";

import { ChevronDown } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useTransition } from "react";

import { type ListingFilters, listingHref, SORTS, type SortId } from "@/lib/listing";

/** DESIGN.md §8.3: "Sort By:" 12 ink-500 + a 175×30 select (13 ink-700, 1px line, radius-sm). */
export function SortSelect({ path, filters, isSearch, extra }: { path: string; filters: ListingFilters; isSearch: boolean; extra?: Record<string, string> }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const id = useId();
  const options = SORTS.filter((s) => isSearch || s.id !== "relevance");

  return (
    <div className="flex items-center gap-2" aria-busy={pending}>
      <label htmlFor={id} className="shrink-0 text-xs text-ink-500">
        Sort By:
      </label>
      <div className="relative">
        <select
          id={id}
          value={filters.sort}
          onChange={(e) => {
            const href = listingHref(path, { ...filters, sort: e.target.value as SortId, page: 1 }, { isSearch, extra });
            start(() => router.push(href, { scroll: false }));
          }}
          className="h-[30px] w-[175px] appearance-none rounded-sm border border-line bg-white pr-8 pl-2.5 text-[13px] text-ink-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          {options.map((s) => (
            <option key={s.id} value={s.id}>
              {s.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden size={18} className="pointer-events-none absolute top-1.5 right-2 text-ink-700" />
      </div>
    </div>
  );
}
