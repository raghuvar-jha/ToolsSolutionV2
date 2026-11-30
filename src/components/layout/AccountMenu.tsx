"use client";

import { ChevronDown, CircleUser } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useId, useRef, useState } from "react";

import { maskMobile } from "@/lib/phone";

/**
 * Header account action (DESIGN.md §5.2 item 4 / §10.1). Signed out: "Login Now" → /login with the
 * current page (read on click) as callbackUrl. Signed in: "My Account" with a small menu (orders, logout). The session
 * is read on the client so pages keep their static shell.
 */
export function AccountMenu({ className, labelClassName }: { className: string; labelClassName: string }) {
  const { data, status } = useSession();
  // Reading the URL with usePathname() would push this header out of the static shell; read it on click instead.
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (status !== "authenticated" || !data?.user) {
    return (
      <Link
        href="/login"
        className={className}
        aria-label="Login Now"
        onClick={(e) => {
          const here = window.location.pathname + window.location.search;
          if (here.startsWith("/login") || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          router.push(`/login?callbackUrl=${encodeURIComponent(here)}`);
        }}
      >
        <CircleUser aria-hidden size={22} />
        <span className={labelClassName}>Login Now</span>
      </Link>
    );
  }

  const item = "block px-4 py-2 text-left text-sm text-ink-700 hover:bg-brand-50 hover:text-brand-600 focus:outline-none focus-visible:bg-brand-50";
  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls={menuId} aria-label="My Account" className={className}>
        <CircleUser aria-hidden size={22} />
        <span className={labelClassName}>
          {data.user.name ?? "My Account"}
          <ChevronDown aria-hidden size={14} className="ml-0.5 inline" />
        </span>
      </button>
      {open && (
        <div id={menuId} className="absolute top-full right-0 z-50 mt-3 w-52 rounded-md border border-line bg-white py-2 shadow-card-hover">
          <p className="border-b border-line px-4 pb-2 text-xs text-ink-500">Signed in as +91 {maskMobile(data.user.phone)}</p>
          <Link href="/track-order" className={`${item} mt-1`} onClick={() => setOpen(false)}>
            My Orders
          </Link>
          <button type="button" className={`${item} w-full`} onClick={() => void signOut({ redirectTo: "/" })}>
            Logout
          </button>
        </div>
      )}
    </div>
  );
}
