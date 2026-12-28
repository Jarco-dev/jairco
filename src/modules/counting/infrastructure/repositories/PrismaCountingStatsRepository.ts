import { param } from "@prisma/orm-postgres/runtime";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CountingLeaderboardEntry,
  CountingTotals,
  CountingUserStats,
} from "@/modules/counting/application/dtos/CountingStatsDto.ts";
import type { CountingStatsRepository } from "@/modules/counting/application/interfaces/CountingStatsRepository.ts";
import type { CountingLeaderboardType } from "@/modules/counting/domain/values/CountingLeaderboardType.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import { paginate } from "@/shared/kernel/lib/paginate.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

const LEADERBOARD_PAGE_SIZE = 10;

@injectable()
export class PrismaCountingStatsRepository implements CountingStatsRepository {
  private repo: PrismaRepository<"CountingStats">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CountingStats");
  }

  async recordCorrect(
    guildId: GuildId,
    userId: UserId,
    count: number,
  ): Promise<ResultType<void, AppError>> {
    const ids = { guildId: guildId.value, userId: userId.value };
    try {
      await this.ensure(ids);
      await this.repo.where(ids).updateAndCount((stats, { fns }) => ({
        correct: fns.raw`${stats.correct} + 1`.returns("pg/int4@1"),
        highest:
          fns.raw`GREATEST(${stats.highest}, ${param(count, { codecId: "pg/int4@1" })})`.returns(
            "pg/int4@1",
          ),
      }));
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to record correct counting answer", {
        error,
        ...ids,
      });
      return errRes(
        AppError.internal("Failed to record correct counting answer"),
      );
    }
  }

  async recordIncorrect(
    guildId: GuildId,
    userId: UserId,
  ): Promise<ResultType<void, AppError>> {
    const ids = { guildId: guildId.value, userId: userId.value };
    try {
      await this.ensure(ids);
      await this.repo.where(ids).updateAndCount((stats, { fns }) => ({
        incorrect: fns.raw`${stats.incorrect} + 1`.returns("pg/int4@1"),
      }));
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to record incorrect counting answer", {
        error,
        ...ids,
      });
      return errRes(
        AppError.internal("Failed to record incorrect counting answer"),
      );
    }
  }

  async getTotals(
    guildDiscordId: string,
  ): Promise<ResultType<CountingTotals, AppError>> {
    try {
      const stats = this.inGuild(guildDiscordId);
      const [totals, usersCorrect, usersIncorrect] = await Promise.all([
        stats.aggregate((aggregate) => ({
          correct: aggregate.sum("correct"),
          incorrect: aggregate.sum("incorrect"),
        })),
        stats
          .where((row) => row.correct.gt(0))
          .aggregate((aggregate) => ({ total: aggregate.count() })),
        stats
          .where((row) => row.incorrect.gt(0))
          .aggregate((aggregate) => ({ total: aggregate.count() })),
      ]);
      return okRes({
        correct: totals.correct ?? 0,
        incorrect: totals.incorrect ?? 0,
        usersCorrect: usersCorrect.total,
        usersIncorrect: usersIncorrect.total,
      });
    } catch (error) {
      this.logger.error("Failed to get counting totals", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to get counting totals"));
    }
  }

  async getUserStats(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<CountingUserStats, AppError>> {
    try {
      const stats = await this.inGuild(guildDiscordId)
        .where((row) => row.User.some({ discordId: userDiscordId }))
        .select("correct", "incorrect", "highest")
        .first();
      return okRes(stats ?? { correct: 0, incorrect: 0, highest: 0 });
    } catch (error) {
      this.logger.error("Failed to get counting user stats", {
        error,
        guildDiscordId,
        userDiscordId,
      });
      return errRes(AppError.internal("Failed to get counting user stats"));
    }
  }

  async getLeaderboard(
    guildDiscordId: string,
    type: CountingLeaderboardType,
    page: number,
  ): Promise<ResultType<Page<CountingLeaderboardEntry>, AppError>> {
    const column = type === "ratio" ? "correct" : type;
    try {
      const ranked = this.inGuild(guildDiscordId).where((row) =>
        row[column].gt(0),
      );
      const { total } = await ranked.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      const { skip, take, ...pagination } = paginate(
        page,
        total,
        LEADERBOARD_PAGE_SIZE,
      );
      const items =
        type === "ratio"
          ? await this.getRatios(guildDiscordId, skip, take)
          : (
              await ranked
                .include("User")
                .orderBy([
                  (row) => row[column].desc(),
                  (row) => row.userId.asc(),
                ])
                .offset(skip)
                .limit(take)
                .all()
            ).map((stats) => ({
              userDiscordId: stats.User.discordId,
              value: stats[type],
            }));
      return okRes({ items, total, ...pagination });
    } catch (error) {
      this.logger.error("Failed to get counting leaderboard", {
        error,
        guildDiscordId,
        type,
        page,
      });
      return errRes(AppError.internal("Failed to get counting leaderboard"));
    }
  }

  private async getRatios(
    guildDiscordId: string,
    skip: number,
    take: number,
  ): Promise<CountingLeaderboardEntry[]> {
    const plan = this.db.client.raw.sql`
      SELECT "User"."discordId" AS "userDiscordId",
        stats."correct"::float8 / GREATEST(stats."incorrect", 1) AS "value"
      FROM "CountingStats" stats
      JOIN "User" ON "User"."id" = stats."userId"
      JOIN "Guild" ON "Guild"."id" = stats."guildId"
      WHERE "Guild"."discordId" = ${param(guildDiscordId, { codecId: "pg/text@1" })} AND stats."correct" > 0
      ORDER BY "value" DESC, stats."correct" DESC, stats."userId" ASC
      LIMIT ${param(take, { codecId: "pg/int4@1" })} OFFSET ${param(skip, { codecId: "pg/int4@1" })}`
      .returnsRow({ userDiscordId: "pg/text@1", value: "pg/float8@1" })
      .build();
    return this.db.client.query(plan);
  }

  private async ensure(ids: {
    guildId: number;
    userId: number;
  }): Promise<void> {
    await this.repo.createAndCount([ids], { onConflict: "skip" });
  }

  private inGuild(guildDiscordId: string) {
    return this.repo.where((row) =>
      row.Guild.some({ discordId: guildDiscordId }),
    );
  }
}
