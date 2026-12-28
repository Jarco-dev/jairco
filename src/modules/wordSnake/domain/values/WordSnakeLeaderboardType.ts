export const WORD_SNAKE_LEADERBOARD_TYPES = [
  "correct",
  "incorrect",
  "ratio",
] as const;

export type WordSnakeLeaderboardType =
  (typeof WORD_SNAKE_LEADERBOARD_TYPES)[number];
