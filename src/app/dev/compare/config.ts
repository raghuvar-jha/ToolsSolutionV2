export const WIDTHS = [1440, 1280, 1024, 768, 390] as const;
export type FrameWidth = (typeof WIDTHS)[number];

export type CompareState = {
  ref: string;
  section: string;
  opacity: number;
  blend: "normal" | "difference";
  x: number;
  y: number;
  w: FrameWidth;
  /** Device pixel ratio the reference was captured at. undefined = auto. */
  dpr?: number;
};
