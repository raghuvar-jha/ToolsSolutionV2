import Link from "next/link";

/** DESIGN.md §5.7: brand-50 pill, 14/500 uppercase brand-600, h 30, px 15, tracking 0.8, radius-sm (09-category-showcase.png). */
export function ViewAllPill({ href, label = "View all" }: { href: string; label?: string }) {
  return (
    <Link
      href={href}
      className="inline-flex h-[30px] shrink-0 items-center rounded-sm bg-brand-50 px-[15px] text-sm font-medium tracking-[0.8px] text-brand-600 uppercase hover:bg-brand-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
    >
      {label}
    </Link>
  );
}
