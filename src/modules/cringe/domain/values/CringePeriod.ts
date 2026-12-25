export const CRINGE_PERIODS = ["month", "year", "allTime"] as const;

export type CringePeriod = (typeof CRINGE_PERIODS)[number];
