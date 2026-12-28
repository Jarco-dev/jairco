export const CRINGE_DIRECTIONS = ["received", "given"] as const;

export type CringeDirection = (typeof CRINGE_DIRECTIONS)[number];
