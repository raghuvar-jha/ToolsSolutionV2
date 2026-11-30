import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";

/** Page numbers to show: first, last, and a window of one either side of the current page. */
export function pageWindow(page: number, pageCount: number): (number | "gap")[] {
  const keep = new Set([1, pageCount, page - 1, page, page + 1].filter((n) => n >= 1 && n <= pageCount));
  const out: (number | "gap")[] = [];
  let prev = 0;
  for (const n of [...keep].sort((a, b) => a - b)) {
    if (n - prev > 1) out.push("gap");
    out.push(n);
    prev = n;
  }
  return out;
}

const cell = "flex h-9 min-w-9 items-center justify-center rounded-sm border px-3 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

/**
 * DESIGN.md §8.5. Moglix loads more on scroll; SPEC §2 asks for pages of 24, so this is a numbered pager
 * in the same idiom: 36px cells, 1px line border, the current page filled brand-600.
 */
export function Pagination({ page, pageCount, hrefFor }: { page: number; pageCount: number; hrefFor: (page: number) => string }) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-10 flex justify-center">
      <ul className="flex flex-wrap items-center justify-center gap-2">
        <li>
          {page > 1 ? (
            <Link href={hrefFor(page - 1)} rel="prev" className={`${cell} gap-1 border-line text-ink-700 hover:border-brand-600 hover:text-brand-600`}>
              <ChevronLeft aria-hidden size={16} />
              Prev
            </Link>
          ) : (
            <span aria-disabled className={`${cell} gap-1 border-line text-ink-400`}>
              <ChevronLeft aria-hidden size={16} />
              Prev
            </span>
          )}
        </li>
        {pageWindow(page, pageCount).map((n, i) =>
          n === "gap" ? (
            <li key={`gap-${i}`} aria-hidden className="px-1 text-sm text-ink-500">
              …
            </li>
          ) : (
            <li key={n}>
              {n === page ? (
                <span aria-current="page" className={`${cell} border-brand-600 bg-brand-600 font-medium text-white`}>
                  {n}
                </span>
              ) : (
                <Link href={hrefFor(n)} aria-label={`Page ${n}`} className={`${cell} border-line text-ink-700 hover:border-brand-600 hover:text-brand-600`}>
                  {n}
                </Link>
              )}
            </li>
          ),
        )}
        <li>
          {page < pageCount ? (
            <Link href={hrefFor(page + 1)} rel="next" className={`${cell} gap-1 border-line text-ink-700 hover:border-brand-600 hover:text-brand-600`}>
              Next
              <ChevronRight aria-hidden size={16} />
            </Link>
          ) : (
            <span aria-disabled className={`${cell} gap-1 border-line text-ink-400`}>
              Next
              <ChevronRight aria-hidden size={16} />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
