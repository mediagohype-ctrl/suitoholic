export type StitchFinish = "standard" | "hand";

export const HAND_STITCH_FEE = 400;

export function getStitchDetailPhoto(finish: StitchFinish) {
  return `/customizer/stitch/${finish}-refined.webp`;
}

export const STITCH_LABEL = {
  hand: "Hand-Stitch",
  standard: "Standard Stitch",
} satisfies Record<StitchFinish, string>;
