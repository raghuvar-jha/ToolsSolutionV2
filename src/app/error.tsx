"use client";

import { type ErrorBoundaryProps, ErrorView } from "@/components/errors/ErrorView";
import { Logo } from "@/components/layout/Logo";

/**
 * Errors thrown by a group layout itself (e.g. the header's data). The store chrome may be what failed,
 * so this renders a bare logo bar instead of it.
 */
export default function RootError(props: ErrorBoundaryProps) {
  return (
    <>
      <header className="flex h-16 items-center border-b border-line bg-white px-4 shadow-rail">
        <Logo className="w-[110px]" />
      </header>
      <ErrorView {...props} />
    </>
  );
}
