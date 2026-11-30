"use client";

import Link from "next/link";
import { useState } from "react";

const toggleCls = "mt-3 text-xs leading-4 font-bold text-brand-600 uppercase hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

/**
 * 23-pdp-specs.png: 2-column table, 1px dashed line borders, even rows on surface-muted, 38px rows
 * of 14 ink-700. The first `initial` rows show, then "Show all specifications".
 */
export function SpecsTable({ rows, initial = 6, caption }: { rows: { label: string; value: string; href?: string }[]; initial?: number; caption: string }) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, initial);
  return (
    <>
      <table className="w-full border-collapse text-sm leading-5 text-ink-700">
        <caption className="sr-only">{caption}</caption>
        <tbody>
          {shown.map((r) => (
            <tr key={r.label} className="even:bg-surface-muted">
              <th scope="row" className="w-1/2 border border-dashed border-line-strong px-[15px] py-[9px] text-left font-normal">
                {r.label}
              </th>
              <td className="border border-dashed border-line-strong px-[15px] py-[9px]">
                {r.href ? (
                  <Link href={r.href} className="text-brand-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
                    {r.value}
                  </Link>
                ) : (
                  r.value
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > initial && (
        <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className={toggleCls}>
          {all ? "Show fewer specifications" : "Show all specifications"}
        </button>
      )}
    </>
  );
}

/** Description clamped to 4 lines with READ MORE / READ LESS (23-pdp-specs.png). */
export function ClampText({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > 320;
  return (
    <>
      <p className={`text-sm leading-[22px] text-ink-700 ${long && !open ? "line-clamp-4" : ""}`}>{text}</p>
      {long && (
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className={toggleCls}>
          {open ? "Read less" : "Read more"}
        </button>
      )}
    </>
  );
}

/** Shows the first `initial` items, then "View N more reviews ›" (24-pdp-reviews.png). */
export function ShowMoreList({ items, initial, moreLabel }: { items: React.ReactNode[]; initial: number; moreLabel: string }) {
  const [all, setAll] = useState(false);
  const hidden = items.length - initial;
  return (
    <>
      <ul>{all ? items : items.slice(0, initial)}</ul>
      {hidden > 0 && (
        <button type="button" onClick={() => setAll((a) => !a)} aria-expanded={all} className={toggleCls}>
          {all ? "Show fewer reviews" : `${moreLabel.replace("{n}", String(hidden))} ›`}
        </button>
      )}
    </>
  );
}
