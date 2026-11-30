import { BadgePercent, PackageCheck, ReceiptIndianRupee } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { auth } from "@/auth";
import { safeCallbackPath } from "@/lib/safe-redirect";

import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Login or Sign Up – Tools Solutions", robots: { index: false } };

const REASONS: Record<string, string> = {
  "/checkout": "Continue to place your order",
  "/track-order": "Continue to track your orders",
};

/**
 * DESIGN.md §10.1 (34-login.png): Moglix opens this as a 700×497 popup; here it is the same panel
 * centred on the grey page. Left: brand-900 welcome panel (Moglix's coins pitch becomes the B2B
 * benefits). Right: the white login card.
 */
export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main data-section="login" className="flex justify-center bg-surface-muted px-4 py-10 md:py-16">
      <div className="flex w-full max-w-[700px] overflow-hidden rounded-md bg-brand-900 shadow-card-hover">
        <aside className="hidden w-[314px] shrink-0 flex-col justify-center px-8 py-10 text-white md:flex">
          <p className="text-lg leading-6 font-bold">Welcome to Tools Solutions</p>
          <p className="mt-1 text-sm font-medium text-brand-200">Business buying, made simpler</p>
          <ul className="mt-8 flex flex-col gap-5 text-sm leading-5 text-white/90">
            <li className="flex gap-3">
              <ReceiptIndianRupee aria-hidden size={22} className="shrink-0 text-brand-200" />
              GST invoice on every order, so you can claim input tax credit
            </li>
            <li className="flex gap-3">
              <BadgePercent aria-hidden size={22} className="shrink-0 text-brand-200" />
              Bulk prices that drop as your quantity grows
            </li>
            <li className="flex gap-3">
              <PackageCheck aria-hidden size={22} className="shrink-0 text-brand-200" />
              Track orders and reorder in a couple of taps
            </li>
          </ul>
        </aside>
        <div className="flex-1 p-[15px] md:py-[60px] md:pr-[30px] md:pl-0">
          <div className="rounded-md bg-white px-5 pt-5 pb-6">
            <Suspense fallback={<div className="h-[196px]" />}>
              <LoginCard searchParams={props.searchParams} />
            </Suspense>
          </div>
          <p className="mt-4 text-center text-[11px] leading-4 text-white">
            By continuing, you agree to our{" "}
            <Link href="/terms" className="underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              Terms of Use
            </Link>{" "}
            &amp;{" "}
            <Link href="/privacy" className="underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
              Privacy Policy
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}

async function LoginCard({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const sp = await searchParams;
  const callbackUrl = safeCallbackPath(Array.isArray(sp.callbackUrl) ? sp.callbackUrl[0] : sp.callbackUrl);
  const session = await auth();
  if (session?.user) redirect(callbackUrl);
  const reason = REASONS[callbackUrl.split("?")[0] ?? ""] ?? "Continue to track your orders";
  return <LoginForm callbackUrl={callbackUrl} reason={reason} />;
}
