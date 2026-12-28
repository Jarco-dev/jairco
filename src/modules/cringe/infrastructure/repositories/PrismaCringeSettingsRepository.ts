import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CringeSettingsRepository } from "@/modules/cringe/application/interfaces/CringeSettingsRepository.ts";
import type { CringeSettings } from "@/modules/cringe/domain/entities/CringeSettings.ts";
import { CringeSettingsMapper } from "@/modules/cringe/infrastructure/mappers/CringeSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaCringeSettingsRepository
  implements CringeSettingsRepository
{
  private repo: PrismaRepository<"CringeSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CringeSettings");
  }

  async save(
    settings: CringeSettings,
  ): Promise<ResultType<CringeSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { enabled: settings.enabled };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(CringeSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save cringe settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save cringe settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CringeSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? CringeSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find cringe settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find cringe settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled cringe settings", { error });
      return errRes(
        AppError.internal("Failed to count enabled cringe settings"),
      );
    }
  }
}
