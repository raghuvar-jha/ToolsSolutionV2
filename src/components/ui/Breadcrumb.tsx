import { ChevronRight } from "lucide-react";
import Link from "next/link";

import type { Crumb } from "@/lib/seo";

/**
 * DESIGN.md §8.1 (20-plp.png / 22-pdp.png): 36px row on the grey page, 12/16 ink-700 links with
 * 16px ink-500 chevrons; the last item is the current page (ink-900, not a link).
 */
export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className="py-2.5">
      <ol className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs leading-4">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${c.name}-${i}`} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <ChevronRight aria-hidden size={16} className="shrink-0 text-ink-500" />}
              {c.href && !last ? (
                <Link href={c.href} className="text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                  {c.name}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="truncate text-ink-900">
                  {c.name}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
