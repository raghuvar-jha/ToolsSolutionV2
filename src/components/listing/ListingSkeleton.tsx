/** Suspense fallback with the ListingView geometry (DESIGN.md §8), so the swap doesn't shift the page. */
export function ListingSkeleton() {
  return (
    <main aria-busy className="bg-surface-muted pb-10">
      <span className="sr-only">Loading products…</span>
      <div className="mx-auto w-full max-w-[1440px] px-4">
        <div className="py-2.5">
          <div className="h-4 w-56 animate-pulse rounded-xs bg-line" />
        </div>
        <div className="flex flex-col gap-[15px] lg:flex-row lg:items-start">
          <div className="hidden h-[640px] w-[242px] shrink-0 animate-pulse rounded-md bg-white lg:block" />
          <div className="min-w-0 flex-1">
            <div className="h-6 w-48 animate-pulse rounded-xs bg-line" />
            <div className="mt-2 mb-2.5 h-[30px]" />
            <div className="grid grid-cols-2 gap-x-2.5 gap-y-10 rounded-md bg-white p-2.5 sm:p-5 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => (
                <div key={i} className="p-2.5">
                  <div className="aspect-square w-full max-w-[204px] animate-pulse rounded-sm bg-surface-muted" />
                  <div className="mt-4 h-4 w-11/12 animate-pulse rounded-xs bg-surface-muted" />
                  <div className="mt-2 h-4 w-2/3 animate-pulse rounded-xs bg-surface-muted" />
                  <div className="mt-4 h-5 w-20 animate-pulse rounded-xs bg-surface-muted" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
