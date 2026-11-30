import { ChevronLeft, ChevronRight } from "lucide-react";

/** DESIGN.md §5.6: 40px white square, shadow-arrow, ink-700 chevron. Desktop only (callers hide it below lg). */
export function CarouselArrow({
  direction,
  onClick,
  hidden,
  className = "",
  label,
}: {
  direction: "prev" | "next";
  onClick: () => void;
  hidden: boolean;
  className?: string;
  label: string;
}) {
  const Icon = direction === "prev" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-hidden={hidden}
      tabIndex={hidden ? -1 : 0}
      className={`absolute z-20 hidden size-10 items-center justify-center bg-white text-ink-700 shadow-arrow transition-opacity duration-150 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 lg:flex ${hidden ? "pointer-events-none opacity-0" : "opacity-100"} ${className}`}
    >
      <Icon aria-hidden size={26} strokeWidth={2} />
    </button>
  );
}
