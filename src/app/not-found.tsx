import type { Metadata } from "next";

import { NotFoundView } from "@/components/errors/NotFoundView";
import { StoreShell } from "@/components/layout/StoreShell";

export const metadata: Metadata = { title: "Page not found – Tools Solutions" };

/** Unmatched URLs (and notFound() outside the store group) render outside every group layout, so this brings the store chrome. */
export default function NotFound() {
  return (
    <StoreShell>
      <NotFoundView />
    </StoreShell>
  );
}
