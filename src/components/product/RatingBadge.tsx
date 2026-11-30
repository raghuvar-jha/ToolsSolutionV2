import { Star } from "lucide-react";

/** DESIGN.md §5.6: 17px success badge "4.7 ★" followed by "(76 Reviews)". Hidden (height kept) with no reviews. */
export function RatingRow({ rating, count, className = "" }: { rating: number; count: number; className?: string }) {
  if (count < 1) return <div aria-hidden className={`h-[17px] ${className}`} />;
  return (
    <div className={`flex h-[17px] items-center gap-1.5 ${className}`}>
      <span className="inline-flex h-[17px] items-center gap-[3px] rounded-xs bg-success pr-[4.5px] pl-[5.5px] text-[11px] leading-none font-medium text-white">
        <span>{rating.toFixed(1)}</span>
        <Star aria-hidden size={8} className="fill-white" strokeWidth={0} />
        <span className="sr-only"> out of 5 stars,</span>
      </span>
      <span className="text-[10px] leading-none text-ink-500">
        ({count} {count === 1 ? "Review" : "Reviews"})
      </span>
    </div>
  );
}
