"use client";

import { EllipsisVertical } from "lucide-react";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

const whatsapp = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;

/** Kebab menu at the end of the header. On mobile it also carries Login and Track Order. */
export function HeaderMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const item =
    "block px-4 py-2.5 text-sm text-ink-700 hover:bg-brand-50 hover:text-brand-600 focus:outline-none focus-visible:bg-brand-50";

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="More options"
        aria-expanded={open}
        aria-controls={menuId}
        className="flex h-10 w-7 items-center justify-center rounded-sm text-ink-700 hover:text-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <EllipsisVertical aria-hidden size={28} strokeWidth={2.5} />
      </button>
      {open && (
        <div
          id={menuId}
          className="absolute top-full right-0 z-50 mt-2 w-56 rounded-md border border-line bg-white py-2 shadow-card-hover"
        >
          <nav aria-label="More" onClick={() => setOpen(false)}>
            <Link href="/login" className={`${item} md:hidden`}>
              Login Now
            </Link>
            <Link href="/track-order" className={`${item} md:hidden`}>
              Track Order
            </Link>
            <Link href="/rfq" className={item}>
              Bulk Enquiry (Get a Quote)
            </Link>
            {whatsapp && (
              <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={item}>
                WhatsApp Support
              </a>
            )}
          </nav>
        </div>
      )}
    </div>
  );
}
