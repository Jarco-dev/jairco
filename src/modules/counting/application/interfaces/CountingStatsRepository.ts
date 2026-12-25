import type {
  CountingLeaderboardEntry,
  CountingTotals,
  CountingUserStats,
} from "@/modules/counting/application/dtos/CountingStatsDto.ts";
import type { CountingLeaderboardType } from "@/modules/counting/domain/values/CountingLeaderboardType.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface CountingStatsRepository {
  recordCorrect(
    guildId: GuildId,
    userId: UserId,
    count: number,
  ): Promise<ResultType<void, AppError>>;
  recordIncorrect(
    guildId: GuildId,
    userId: UserId,
  ): Promise<ResultType<void, AppError>>;
  getTotals(
    guildDiscordId: string,
  ): Promise<ResultType<CountingTotals, AppError>>;
  getUserStats(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<CountingUserStats, AppError>>;
  getLeaderboard(
    guildDiscordId: string,
    type: CountingLeaderboardType,
    page: number,
  ): Promise<ResultType<Page<CountingLeaderboardEntry>, AppError>>;
}
