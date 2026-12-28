import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { StickerFilterSettingsRepository } from "@/modules/channels/application/interfaces/StickerFilterSettingsRepository.ts";
import type { StickerFilterSettings } from "@/modules/channels/domain/entities/StickerFilterSettings.ts";
import { StickerFilterSettingsMapper } from "@/modules/channels/infrastructure/mappers/StickerFilterSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaStickerFilterSettingsRepository
  implements StickerFilterSettingsRepository
{
  private repo: PrismaRepository<"StickerFilterSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("StickerFilterSettings");
  }

  async save(
    settings: StickerFilterSettings,
  ): Promise<ResultType<StickerFilterSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { enabled: settings.enabled };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(StickerFilterSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save sticker filter settings", {
        error,
        guildId,
        data,
      });
      return errRes(
        AppError.internal("Failed to save sticker filter settings"),
      );
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<StickerFilterSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? StickerFilterSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find sticker filter settings", {
        error,
        guildDiscordId,
      });
      return errRes(
        AppError.internal("Failed to find sticker filter settings"),
      );
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled sticker filter settings", {
        error,
      });
      return errRes(
        AppError.internal("Failed to count enabled sticker filter settings"),
      );
    }
  }
}
