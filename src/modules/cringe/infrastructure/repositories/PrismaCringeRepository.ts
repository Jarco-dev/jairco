import { and, type ModelAccessor } from "@prisma/orm-postgres/orm-client";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CringeLeaderboardEntry,
  CringeStatistics,
} from "@/modules/cringe/application/dtos/CringeDto.ts";
import type {
  CringeRepository,
  NewCringe,
} from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { Cringe } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { CringeDirection } from "@/modules/cringe/domain/values/CringeDirection.ts";
import { CringeMapper } from "@/modules/cringe/infrastructure/mappers/CringeMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Contract } from "@/shared/infrastructure/persistence/prisma/generated/contract.d.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import { paginate } from "@/shared/kernel/lib/paginate.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

const PAGE_SIZE = 10;

@injectable()
export class PrismaCringeRepository implements CringeRepository {
  private repo: PrismaRepository<"Cringe">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("Cringe");
  }

  async create(cringe: NewCringe): Promise<ResultType<void, AppError>> {
    const data = {
      guildId: cringe.guildId.value,
      givenById: cringe.givenById.value,
      receivedById: cringe.receivedById.value,
      channelDiscordId: cringe.message?.channelDiscordId ?? null,
      messageDiscordId: cringe.message?.messageDiscordId ?? null,
      messageContent: cringe.message?.content ?? null,
      createdAt: cringe.createdAt,
    };
    try {
      await this.repo.create(data);
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to create cringe", {
        error,
        guildId: data.guildId,
        messageDiscordId: data.messageDiscordId,
      });
      return errRes(AppError.internal("Failed to create cringe"));
    }
  }

  async existsForMessage(
    messageDiscordId: string,
  ): Promise<ResultType<boolean, AppError>> {
    try {
      return okRes((await this.repo.first({ messageDiscordId })) !== null);
    } catch (error) {
      this.logger.error("Failed to find cringe by message", {
        error,
        messageDiscordId,
      });
      return errRes(AppError.internal("Failed to find cringe by message"));
    }
  }

  async findById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<Cringe | null, AppError>> {
    try {
      const cringe = await this.withUsers(this.inGuild(guildDiscordId))
        .where({ id })
        .first();
      return okRes(cringe ? CringeMapper.toDomain(cringe) : null);
    } catch (error) {
      this.logger.error("Failed to find cringe", { error, guildDiscordId, id });
      return errRes(AppError.internal("Failed to find cringe"));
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
      this.logger.error("Failed to delete cringe", {
        error,
        guildDiscordId,
        id,
      });
      return errRes(AppError.internal("Failed to delete cringe"));
    }
  }

  async countByUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
  ): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.byUser(
        guildDiscordId,
        userDiscordId,
        direction,
      ).aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count cringes", {
        error,
        guildDiscordId,
        userDiscordId,
        direction,
      });
      return errRes(AppError.internal("Failed to count cringes"));
    }
  }

  async findPageByUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
    page: number,
  ): Promise<ResultType<Page<Cringe>, AppError>> {
    const byUser = this.byUser(guildDiscordId, userDiscordId, direction);
    try {
      const { total } = await byUser.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      const { skip, take, ...pagination } = paginate(page, total, PAGE_SIZE);
      const cringes = await this.withUsers(byUser)
        .orderBy((cringe) => cringe.id.desc())
        .offset(skip)
        .limit(take)
        .all();
      return okRes({
        items: cringes.map(CringeMapper.toDomain),
        total,
        ...pagination,
      });
    } catch (error) {
      this.logger.error("Failed to find cringes by user", {
        error,
        guildDiscordId,
        userDiscordId,
        direction,
        page,
      });
      return errRes(AppError.internal("Failed to find cringes by user"));
    }
  }

  async deleteAllByUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
  ): Promise<ResultType<void, AppError>> {
    try {
      await this.byUser(
        guildDiscordId,
        userDiscordId,
        direction,
      ).deleteAndCount();
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to delete cringes by user", {
        error,
        guildDiscordId,
        userDiscordId,
        direction,
      });
      return errRes(AppError.internal("Failed to delete cringes by user"));
    }
  }

  async getStatistics(
    guildDiscordId: string,
  ): Promise<ResultType<CringeStatistics, AppError>> {
    try {
      const users = this.db.client.orm.public.User;
      const cringes = this.inGuild(guildDiscordId);
      const [all, withMessage, givers, receivers] = await Promise.all([
        cringes.aggregate((aggregate) => ({ total: aggregate.count() })),
        cringes
          .where((cringe) => cringe.messageDiscordId.isNotNull())
          .aggregate((aggregate) => ({ total: aggregate.count() })),
        users
          .where((user) =>
            user.CringesGiven.some((cringe) =>
              cringe.Guild.some({ discordId: guildDiscordId }),
            ),
          )
          .aggregate((aggregate) => ({ total: aggregate.count() })),
        users
          .where((user) =>
            user.CringesReceived.some((cringe) =>
              cringe.Guild.some({ discordId: guildDiscordId }),
            ),
          )
          .aggregate((aggregate) => ({ total: aggregate.count() })),
      ]);
      return okRes({
        total: all.total,
        withMessage: withMessage.total,
        withoutMessage: all.total - withMessage.total,
        givers: givers.total,
        receivers: receivers.total,
      });
    } catch (error) {
      this.logger.error("Failed to get cringe statistics", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to get cringe statistics"));
    }
  }

  async getLeaderboard(
    guildDiscordId: string,
    direction: CringeDirection,
    since: Date | null,
    page: number,
  ): Promise<ResultType<Page<CringeLeaderboardEntry>, AppError>> {
    const relation =
      direction === "received" ? "CringesReceived" : "CringesGiven";
    const counts = (cringe: ModelAccessor<Contract, "Cringe", "public">) =>
      and(
        cringe.Guild.some({ discordId: guildDiscordId }),
        ...(since ? [cringe.createdAt.gte(since)] : []),
      );
    try {
      const ranked = this.db.client.orm.public.User.where((user) =>
        user[relation].some(counts),
      );
      const { total } = await ranked.aggregate((aggregate) => ({
        total: aggregate.count(),
      }));
      const { skip, take, ...pagination } = paginate(page, total, PAGE_SIZE);
      const users = await ranked
        .select("discordId")
        .include(relation, (cringes) => cringes.where(counts).count())
        .orderBy([
          (user) => user[relation].count(counts).desc(),
          (user) => user.id.asc(),
        ])
        .offset(skip)
        .limit(take)
        .all();
      const items = users.map((user) => ({
        userDiscordId: user.discordId,
        value: user[relation],
      }));
      return okRes({ items, total, ...pagination });
    } catch (error) {
      this.logger.error("Failed to get cringe leaderboard", {
        error,
        guildDiscordId,
        direction,
        since,
        page,
      });
      return errRes(AppError.internal("Failed to get cringe leaderboard"));
    }
  }

  private inGuild(guildDiscordId: string) {
    return this.repo.where((cringe) =>
      cringe.Guild.some({ discordId: guildDiscordId }),
    );
  }

  private byUser(
    guildDiscordId: string,
    userDiscordId: string,
    direction: CringeDirection,
  ) {
    const relation = direction === "received" ? "ReceivedBy" : "GivenBy";
    return this.inGuild(guildDiscordId).where((cringe) =>
      cringe[relation].some({ discordId: userDiscordId }),
    );
  }

  private withUsers(cringes: ReturnType<typeof this.inGuild>) {
    return cringes.include("GivenBy").include("ReceivedBy");
  }
}
