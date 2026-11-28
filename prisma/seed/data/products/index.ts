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

export type { SeedProduct } from "./_define";

export const products = [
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
