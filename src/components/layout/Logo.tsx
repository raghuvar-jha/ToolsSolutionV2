import Link from "next/link";

/**
 * Tools Solutions wordmark, set in the brand font and colours.
 * Interim: swap for the client's SVG logo (/images/brand/logo-dark.svg and logo-light.svg) when supplied.
 */
export function Logo({ tone = "dark", className = "" }: { tone?: "dark" | "light"; className?: string }) {
  const light = tone === "light";
  return (
    <Link
      href="/"
      aria-label="Tools Solutions home"
      className={`inline-flex flex-col leading-none focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${className}`}
    >
      <span className={`text-[17px] font-bold tracking-[0.04em] ${light ? "text-white" : "text-brand-900"}`}>TOOLS</span>
      <span className={`mt-[3px] text-[8.5px] font-medium tracking-[0.3em] ${light ? "text-brand-100" : "text-brand-600"}`}>SOLUTIONS</span>
    </Link>
  );
}
