"use client";

import { type ErrorBoundaryProps, ErrorView } from "@/components/errors/ErrorView";

/** Errors in cart / checkout render under the checkout header. */
export default function CheckoutError(props: ErrorBoundaryProps) {
  return <ErrorView {...props} />;
}
