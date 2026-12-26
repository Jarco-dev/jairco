import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingGameRepository } from "@/modules/counting/application/interfaces/CountingGameRepository.ts";
import type { CountingGame } from "@/modules/counting/domain/entities/CountingGame.ts";
import { CountingGameMapper } from "@/modules/counting/infrastructure/mappers/CountingGameMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaCountingGameRepository implements CountingGameRepository {
  private repo: PrismaRepository<"CountingGame">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CountingGame");
  }

  async save(game: CountingGame): Promise<ResultType<CountingGame, AppError>> {
    const guildId = game.guildId.value;
    const data = {
      currentCount: game.currentCount,
      highestCount: game.highestCount,
      currentUserDiscordId: game.currentUserDiscordId,
    };

    try {
      const dbGame = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(CountingGameMapper.toDomain(dbGame));
    } catch (error) {
      this.logger.error("Failed to save counting game", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save counting game"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CountingGame | null, AppError>> {
    try {
      const dbGame = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(dbGame ? CountingGameMapper.toDomain(dbGame) : null);
    } catch (error) {
      this.logger.error("Failed to find counting game", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find counting game"));
    }
  }

  async findHighestCurrentCount(): Promise<ResultType<number, AppError>> {
    try {
      const { highest } = await this.repo.aggregate((aggregate) => ({
        highest: aggregate.max("currentCount"),
      }));
      return okRes(highest ?? 0);
    } catch (error) {
      this.logger.error("Failed to get highest current count", { error });
      return errRes(AppError.internal("Failed to get highest current count"));
    }
  }
}
