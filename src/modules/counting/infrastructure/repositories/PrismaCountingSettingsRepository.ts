import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingSettingsRepository } from "@/modules/counting/application/interfaces/CountingSettingsRepository.ts";
import type { CountingSettings } from "@/modules/counting/domain/entities/CountingSettings.ts";
import { CountingSettingsMapper } from "@/modules/counting/infrastructure/mappers/CountingSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaCountingSettingsRepository
  implements CountingSettingsRepository
{
  private repo: PrismaRepository<"CountingSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CountingSettings");
  }

  async save(
    settings: CountingSettings,
  ): Promise<ResultType<CountingSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { enabled: settings.enabled, channelId: settings.channelId };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(CountingSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save counting settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save counting settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CountingSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? CountingSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find counting settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find counting settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled counting settings", { error });
      return errRes(
        AppError.internal("Failed to count enabled counting settings"),
      );
    }
  }
}
