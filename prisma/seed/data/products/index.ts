import abrasives from "./abrasives";
import clampingWorkholding from "./clamping-workholding";
import cuttingDrilling from "./cutting-drilling";
import electricals from "./electricals";
import handTools from "./hand-tools";
import measuringInspection from "./measuring-inspection";
import pneumatics from "./pneumatics";
import powerTools from "./power-tools";
import safetySupplies from "./safety-supplies";
import welding from "./welding";

import type { SeedProduct } from "./_define";

export type { SeedProduct };

export const products: SeedProduct[] = [
  ...cuttingDrilling,
  ...powerTools,
  ...measuringInspection,
  ...handTools,
  ...safetySupplies,
  ...clampingWorkholding,
  ...abrasives,
  ...welding,
  ...electricals,
  ...pneumatics,
];

/** Sub-category tiles reuse the photo of their first product, so categories need only 10 images of their own. */
export function subCategoryImageUrl(sub: string): string {
  const url = products.find((p) => p.categorySlug === sub)?.images[0]?.url;
  if (!url) throw new Error(`Sub-category "${sub}" has no product to take a photo from`);
  return url;
}
