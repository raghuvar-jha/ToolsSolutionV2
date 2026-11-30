import { Star } from "lucide-react";

import type { ProductDetail } from "@/lib/queries/catalog";

import { ShowMoreList } from "./Expandable";

const date = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function Stars({ rating, size }: { rating: number; size: number }) {
  return (
    <span className="inline-flex gap-1" role="img" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} aria-hidden size={size} strokeWidth={0} className={n <= rating ? "fill-success" : "fill-star-empty"} />
      ))}
    </span>
  );
}

/**
 * DESIGN.md §9.7 "Reviews & Ratings" (24-pdp-reviews.png): average 32/700 success + star, a 5→1
 * histogram (280×10 success bars, % in ink-500), then reviews split by 1px dashed rules, two shown
 * before "View n more reviews". The average and count are the product's; the bars are the written reviews.
 */
export function ProductReviews({ p }: { p: ProductDetail }) {
  const written = p.reviews.length;
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-24 rounded-md bg-white p-[15px]">
      <h2 id="reviews-title" className="text-lg leading-6 font-medium text-ink-900">
        Reviews &amp; Ratings
      </h2>
      <p className="mt-1.5 text-sm leading-5 text-ink-700">{p.name}</p>

      {p.ratingCount === 0 && written === 0 ? (
        <p className="mt-5 text-sm text-ink-500">No reviews yet for this product.</p>
      ) : (
        <>
          <div className="mt-5 flex flex-col gap-6 border-b border-dashed border-line-strong pb-6 sm:flex-row sm:items-center sm:gap-14">
            <div className="flex w-[190px] flex-col items-center text-center">
              <p className="flex items-center gap-1 text-[32px] leading-10 font-bold text-success">
                {p.ratingAvg.toFixed(1)}
                <Star aria-hidden size={26} strokeWidth={0} className="fill-success" />
                <span className="sr-only"> out of 5</span>
              </p>
              <p className="mt-3 text-sm leading-5 text-ink-700">
                Average rating based on {p.ratingCount} {p.ratingCount === 1 ? "rating" : "ratings"}
                {written > 0 && ` and ${written} ${written === 1 ? "review" : "reviews"}`}
              </p>
            </div>
            {written > 0 && (
              <dl className="flex flex-col gap-2.5">
                {[5, 4, 3, 2, 1].map((star) => {
                  const pct = Math.round(((p.histogram[star - 1] ?? 0) / written) * 100);
                  return (
                    <div key={star} className="flex items-center gap-2 text-sm leading-4">
                      <dt className="w-3 text-ink-700">
                        {star}
                        <span className="sr-only"> stars</span>
                      </dt>
                      <dd className="flex items-center gap-2.5">
                        <span aria-hidden className="h-2.5 w-[min(280px,50vw)] overflow-hidden rounded-xs bg-surface-muted">
                          <span className="block h-full bg-success" style={{ width: `${pct}%` }} />
                        </span>
                        <span className="w-10 text-ink-500">{pct}%</span>
                      </dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </div>

          {written > 0 && (
            <ShowMoreList
              initial={2}
              moreLabel="View {n} more reviews"
              items={p.reviews.map((r) => (
                <li key={r.id} className="border-b border-dashed border-line-strong py-[15px]">
                  <Stars rating={r.rating} size={22} />
                  <p className="mt-3 text-sm leading-5 text-ink-700">
                    {r.author}
                    {(r.company || r.city) && <span className="text-ink-500"> · {[r.company, r.city].filter(Boolean).join(", ")}</span>}
                  </p>
                  <p className="text-xs leading-5 text-ink-500">
                    <time dateTime={r.createdAt}>{date.format(new Date(r.createdAt))}</time>
                  </p>
                  {r.title && <p className="mt-3 text-sm leading-5 font-bold text-ink-900">{r.title}</p>}
                  <p className={`text-sm leading-5 text-ink-700 ${r.title ? "mt-1" : "mt-3"}`}>{r.body}</p>
                </li>
              ))}
            />
          )}
        </>
      )}
    </section>
  );
}
