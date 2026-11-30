import { Star } from "lucide-react";

import { getFeaturedReviews, type HomeReview } from "@/lib/queries/home";

import { ReviewsCarousel } from "./ReviewsCarousel";

/** Five 26px stars (21.7px of ink each, 30px pitch): `star` up to the rating, `star-empty` after. */
function Stars({ rating }: { rating: number }) {
  return (
    <div role="img" aria-label={`Rated ${rating} out of 5`} className="mt-[5px] -ml-[2px] flex gap-1">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden
          size={26}
          strokeWidth={0}
          className={i < rating ? "fill-star text-star" : "fill-star-empty text-star-empty"}
        />
      ))}
    </div>
  );
}

/**
 * 380×246 card (11-customer-reviews.png): tag chip flush top-right, “ glyph, 4-line quote,
 * divider at y 168, author, stars. Heights are fixed so dividers line up across cards.
 */
function ReviewCard({ review }: { review: HomeReview }) {
  return (
    <figure className="relative h-[246px] rounded-lg border border-surface-muted bg-white px-[15px]">
      {review.tag && (
        <span className="absolute top-0 right-0 flex h-7 items-center rounded-tr-[11px] rounded-bl-[12px] bg-tag-bg px-3.5 text-[13px] font-bold text-tag-fg">
          {review.tag}
        </span>
      )}
      {/* Round "66" quote mark, 22.7×17.3 of ink at (20, 22.7) like the reference; Roboto's “ is slanted. */}
      <svg aria-hidden viewBox="0 0 23 18" preserveAspectRatio="none" className="mt-[20.7px] ml-1 block h-[18px] w-[22.7px] fill-brand-600/50">
        <path d="M5 18a5 5 0 0 1-5-5c0-5.6 3.3-10 9.3-12.6l1.1 2.1C7 4.2 5.2 6.4 4.8 8.1A5 5 0 1 1 5 18z" />
        <path d="M17.5 18a5 5 0 0 1-5-5c0-5.6 3.3-10 9.3-12.6l1.1 2.1c-3.4 1.7-5.2 3.9-5.6 5.6A5 5 0 1 1 17.5 18z" />
      </svg>
      <blockquote className="mt-[8.3px] h-[120px]">
        <p className="line-clamp-4 text-sm leading-[21px] text-ink-700">{review.body}</p>
      </blockquote>
      <figcaption className="border-t border-line pt-[9.5px]">
        <span className="block truncate text-base leading-5 font-medium text-ink-700">{review.author}</span>
        <Stars rating={review.rating} />
      </figcaption>
    </figure>
  );
}

/**
 * DESIGN.md §1 #13 / §5.14: "Customer Reviews" on a white → brand-50 panel (Moglix's pink fade)
 * with a carousel of featured store reviews.
 */
export async function CustomerReviews() {
  const reviews = await getFeaturedReviews(8);
  if (reviews.length === 0) return null;
  return (
    <section data-section="customer-reviews" aria-labelledby="customer-reviews-title" className="mx-auto mt-[23px] w-full max-w-[1440px] px-4 pb-10">
      <div className="rounded-md bg-linear-to-b from-white from-[8%] to-brand-50 p-[15px]">
        <h2 id="customer-reviews-title" className="text-lg leading-[26px] font-bold text-ink-700">
          Customer Reviews
        </h2>
        <p className="mt-px text-sm leading-5 text-ink-700">Words of appreciation</p>
        <div className="mt-[14px]">
          <ReviewsCarousel label="Customer reviews">
            {reviews.map((r) => (
              <ReviewCard key={r.id} review={r} />
            ))}
          </ReviewsCarousel>
        </div>
      </div>
    </section>
  );
}
