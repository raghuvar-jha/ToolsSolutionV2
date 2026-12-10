import Link from "next/link";

import { SearchBox } from "@/components/layout/SearchBox";
import { FallbackImage } from "@/components/ui/FallbackImage";
import { CategoryIcon } from "@/lib/category-icons";
import { getTrendingCategories } from "@/lib/queries/home";

import { ErrorPanel } from "./ErrorPanel";

/**
 * DESIGN.md §11.1 (36-404.png): the 404 body inside the store chrome. Panel + search box, then
 * "Trending Categories": six 211×190 cards (gap 28) on the `surface-muted` band.
 */
export async function NotFoundView() {
  const categories = await getTrendingCategories();

  return (
    <main data-section="not-found" className="bg-surface-muted px-[15px] pb-[5px]">
      <div className="mx-auto w-full max-w-[1410px]">
        <ErrorPanel
          code="404"
          caption="PAGE NOT FOUND"
          title="Oops!!! Page not Found!!"
          body="We couldn't find that page. It may have moved, or the link is mistyped. Try a search, or pick a category below."
        >
          <SearchBox className="mx-auto mt-5 w-full max-w-[600px] text-left" />
          <Link
            href="/"
            className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Go to homepage
          </Link>
        </ErrorPanel>

        {categories.length > 0 && (
          <section aria-labelledby="trending-title" className="pt-[11px] pb-[15px]">
            <h2 id="trending-title" className="text-base leading-6 font-medium text-ink-900">
              Trending Categories
            </h2>
            <ul className="mt-3.5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 lg:gap-7">
              {categories.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/c/${c.slug}`}
                    className="group flex h-[150px] flex-col items-center rounded-sm bg-white px-2 pt-5 text-center hover:shadow-card-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:h-[190px] lg:pt-7"
                  >
                    <span className="relative flex size-[70px] items-center justify-center lg:size-[90px]">
                      <FallbackImage
                        src={c.imageUrl}
                        alt=""
                        fill
                        sizes="90px"
                        className="object-contain transition-transform duration-150 group-hover:scale-105"
                        fallback={<CategoryIcon slug={c.slug} aria-hidden size={48} strokeWidth={1.4} className="text-brand-700" />}
                      />
                    </span>
                    <span className="mt-1.5 text-[13px] leading-[18px] font-medium text-ink-900 group-hover:text-brand-600">{c.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
