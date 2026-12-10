"use client";

import { type ErrorBoundaryProps, ErrorView } from "@/components/errors/ErrorView";

/** Errors in a store page render inside the store chrome (header, rail, footer keep working). */
export default function StoreError(props: ErrorBoundaryProps) {
  return <ErrorView {...props} />;
}
