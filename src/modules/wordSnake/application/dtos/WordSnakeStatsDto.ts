import type { WordSnakeLeaderboardType } from "@/modules/wordSnake/domain/values/WordSnakeLeaderboardType.ts";

export interface WordSnakeUserStats {
  correct: number;
  incorrect: number;
}

export interface WordSnakeTotals {
  correct: number;
  incorrect: number;
  usersCorrect: number;
  usersIncorrect: number;
}

export interface WordSnakeLeaderboardEntry {
  userDiscordId: string;
  value: number;
}

export interface GetWordSnakeStatisticsInput {
  guildId: string;
}

export interface GetWordSnakeStatisticsOutput extends WordSnakeTotals {
  highest: number;
}

export interface GetWordSnakeUserStatsInput {
  guildId: string;
  userId: string;
}

export interface GetWordSnakeLeaderboardInput {
  guildId: string;
  type: WordSnakeLeaderboardType;
  page: number;
}
