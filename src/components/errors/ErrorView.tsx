"use client";

import Link from "next/link";
import { useEffect } from "react";

import { ErrorPanel } from "./ErrorPanel";

export type ErrorBoundaryProps = { error: unknown; retry: () => void };

const primary =
  "inline-flex h-10 items-center rounded-sm bg-brand-600 px-8 text-sm font-medium text-white uppercase hover:bg-brand-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1";
const secondary =
  "inline-flex h-10 items-center rounded-sm border border-brand-600 px-8 text-sm font-medium text-brand-600 uppercase hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500";

/**
 * DESIGN.md §11.2: the 500 body for error.tsx / global-error.tsx, using the 404 panel (36-404.png) with
 * TRY AGAIN + GO TO HOMEPAGE. Server errors only expose `digest` in production; it is shown so support
 * can match the server log.
 */
export function ErrorView({ error, retry }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest = error instanceof Error && "digest" in error && typeof error.digest === "string" ? error.digest : null;

  return (
    <main data-section="error" className="flex-1 bg-surface-muted px-[15px] pb-5">
      <div className="mx-auto w-full max-w-[1410px]">
        <ErrorPanel
          code="500"
          caption="NOT DELIVERED"
          title="Oops!!! Something went wrong!!"
          body="We hit a snag loading this page. Please try again. If it keeps happening, contact us and quote the reference below."
        >
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <button type="button" onClick={() => retry()} className={primary}>
              Try again
            </button>
            <Link href="/" className={secondary}>
              Go to homepage
            </Link>
          </div>
          {digest && <p className="mt-4 text-xs text-ink-500">Reference: {digest}</p>}
        </ErrorPanel>
      </div>
    </main>
  );
}
