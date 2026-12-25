import type { CountingLeaderboardType } from "@/modules/counting/domain/values/CountingLeaderboardType.ts";

export interface CountingUserStats {
  correct: number;
  incorrect: number;
  highest: number;
}

export interface CountingTotals {
  correct: number;
  incorrect: number;
  usersCorrect: number;
  usersIncorrect: number;
}

export interface CountingLeaderboardEntry {
  userDiscordId: string;
  value: number;
}

export interface GetCountingStatisticsInput {
  guildId: string;
}

export interface GetCountingStatisticsOutput extends CountingTotals {
  highest: number;
}

export interface GetCountingUserStatsInput {
  guildId: string;
  userId: string;
}

export interface GetCountingLeaderboardInput {
  guildId: string;
  type: CountingLeaderboardType;
  page: number;
}
