export const COUNTING_LEADERBOARD_TYPES = [
  "correct",
  "incorrect",
  "highest",
  "ratio",
] as const;

export type CountingLeaderboardType =
  (typeof COUNTING_LEADERBOARD_TYPES)[number];
