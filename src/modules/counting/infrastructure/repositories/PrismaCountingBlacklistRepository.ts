import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CountingBlacklistRepository,
  NewCountingBlacklistEntry,
} from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import { CountingBlacklistEntryMapper } from "@/modules/counting/infrastructure/mappers/CountingBlacklistEntryMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import { paginate } from "@/shared/kernel/lib/paginate.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

const PAGE_SIZE = 25;

@injectable()
export class PrismaCountingBlacklistRepository
  implements CountingBlacklistRepository
{
  private repo: PrismaRepository<"CountingBlacklistEntry">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CountingBlacklistEntry");
  }

  async add(
    entry: NewCountingBlacklistEntry,
  ): Promise<ResultType<boolean, AppError>> {
    const data = {
      guildId: entry.guildId.value,
      userId: entry.userId.value,
      givenById: entry.givenById.value,
      reason: entry.reason,
      createdAt: entry.createdAt,
    };
    try {
      const count = await this.repo.createAndCount([data], {
        onConflict: "skip",
      });
      return okRes(count > 0);
    } catch (error) {
      this.logger.error("Failed to add counting blacklist entry", {
        error,
        data,
      });
      return errRes(
        AppError.internal("Failed to add counting blacklist entry"),
      );
    }
  }

  async exists(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<boolean, AppError>> {
    try {
      const entry = await this.inGuild(guildDiscordId)
        .where((entry) => entry.User.some({ discordId: userDiscordId }))
        .select("id")
        .first();
      return okRes(entry !== null);
    } catch (error) {
      this.logger.error("Failed to check counting blacklist", {
        error,
        guildDiscordId,
        userDiscordId,
      });
      return errRes(AppError.internal("Failed to check counting blacklist"));
    }
  }

  async findById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<CountingBlacklistEntry | null, AppError>> {
    try {
      const entry = await this.withUsers(guildDiscordId).where({ id }).first();
      return okRes(entry ? CountingBlacklistEntryMapper.toDomain(entry) : null);
    } catch (error) {
      this.logger.error("Failed to find counting blacklist entry", {
        error,
        guildDiscordId,
        id,
      });
      return errRes(
        AppError.internal("Failed to find counting blacklist entry"),
      );
    }
  }

  async findPage(
    guildDiscordId: string,
    page: number,
  ): Promise<ResultType<Page<CountingBlacklistEntry>, AppError>> {
    try {
      const { total } = await this.inGuild(guildDiscordId).aggregate(
        (aggregate) => ({ total: aggregate.count() }),
      );
      const { skip, take, ...pagination } = paginate(page, total, PAGE_SIZE);
      const entries = await this.withUsers(guildDiscordId)
        .orderBy((entry) => entry.id.desc())
        .offset(skip)
        .limit(take)
        .all();
      return okRes({
        items: entries.map(CountingBlacklistEntryMapper.toDomain),
        total,
        ...pagination,
      });
    } catch (error) {
      this.logger.error("Failed to find counting blacklist entries", {
        error,
        guildDiscordId,
        page,
      });
      return errRes(
        AppError.internal("Failed to find counting blacklist entries"),
      );
    }
  }

  async deleteById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<void, AppError>> {
    try {
      await this.inGuild(guildDiscordId).where({ id }).deleteAndCount();
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete counting blacklist entry", {
        error,
        guildDiscordId,
        id,
      });
      return errRes(
        AppError.internal("Failed to delete counting blacklist entry"),
      );
    }
  }

  private inGuild(guildDiscordId: string) {
    return this.repo.where((entry) =>
      entry.Guild.some({ discordId: guildDiscordId }),
    );
  }

  private withUsers(guildDiscordId: string) {
    return this.inGuild(guildDiscordId).include("User").include("GivenBy");
  }
}
