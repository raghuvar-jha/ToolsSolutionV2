import Link from "next/link";

import { LogoMark } from "./LogoMark";

/**
 * Tools Solutions logo: the client's "TS" monogram beside the TOOLS / SOLUTIONS wordmark, in the brand colours.
 * Fits the 110px logo box of the header (DESIGN.md §5.2).
 */
export function Logo({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      aria-label="Tools Solutions home"
      className={`inline-flex items-center gap-[5px] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${className}`}
    >
      <LogoMark className={`size-7 shrink-0 ${light ? "text-white" : "text-brand-900"}`} />
      <span className="inline-flex flex-col leading-none">
        <span className={`text-[17px] font-bold tracking-[0.04em] ${light ? "text-white" : "text-brand-900"}`}>TOOLS</span>
        <span className={`mt-[3px] text-[8.5px] font-medium tracking-[0.24em] ${light ? "text-brand-100" : "text-brand-600"}`}>SOLUTIONS</span>
      </span>
    </Link>
  );
}
