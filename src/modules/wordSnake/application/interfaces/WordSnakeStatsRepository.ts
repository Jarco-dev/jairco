import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type {
  WordSnakeLeaderboardEntry,
  WordSnakeTotals,
  WordSnakeUserStats,
} from "@/modules/wordSnake/application/dtos/WordSnakeStatsDto.ts";
import type { WordSnakeLeaderboardType } from "@/modules/wordSnake/domain/values/WordSnakeLeaderboardType.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface WordSnakeStatsRepository {
  recordCorrect(
    guildId: GuildId,
    userId: UserId,
  ): Promise<ResultType<void, AppError>>;
  recordIncorrect(
    guildId: GuildId,
    userId: UserId,
  ): Promise<ResultType<void, AppError>>;
  getTotals(
    guildDiscordId: string,
  ): Promise<ResultType<WordSnakeTotals, AppError>>;
  getUserStats(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<WordSnakeUserStats, AppError>>;
  getLeaderboard(
    guildDiscordId: string,
    type: WordSnakeLeaderboardType,
    page: number,
  ): Promise<ResultType<Page<WordSnakeLeaderboardEntry>, AppError>>;
}
