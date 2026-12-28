import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { WordSnakeSettingsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeSettingsRepository.ts";
import type { WordSnakeSettings } from "@/modules/wordSnake/domain/entities/WordSnakeSettings.ts";
import { WordSnakeSettingsMapper } from "@/modules/wordSnake/infrastructure/mappers/WordSnakeSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaWordSnakeSettingsRepository
  implements WordSnakeSettingsRepository
{
  private repo: PrismaRepository<"WordSnakeSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("WordSnakeSettings");
  }

  async save(
    settings: WordSnakeSettings,
  ): Promise<ResultType<WordSnakeSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { enabled: settings.enabled, channelId: settings.channelId };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(WordSnakeSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save word snake settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save word snake settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<WordSnakeSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? WordSnakeSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find word snake settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find word snake settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled word snake settings", {
        error,
      });
      return errRes(
        AppError.internal("Failed to count enabled word snake settings"),
      );
    }
  }
}
