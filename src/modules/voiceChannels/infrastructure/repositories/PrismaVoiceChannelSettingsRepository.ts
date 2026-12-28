import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceChannelSettingsRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelSettingsRepository.ts";
import type { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import { VoiceChannelSettingsMapper } from "@/modules/voiceChannels/infrastructure/mappers/VoiceChannelSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaVoiceChannelSettingsRepository
  implements VoiceChannelSettingsRepository
{
  private repo: PrismaRepository<"VoiceChannelSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("VoiceChannelSettings");
  }

  async save(
    settings: VoiceChannelSettings,
  ): Promise<ResultType<VoiceChannelSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = {
      enabled: settings.enabled,
      triggerChannelId: settings.triggerChannelId,
      categoryId: settings.categoryId,
      nameTemplate: settings.nameTemplate,
      userLimit: settings.userLimit,
      locked: settings.locked,
      hidden: settings.hidden,
      claimDelayMinutes: settings.claimDelayMinutes,
      logPresence: settings.logPresence,
      logActions: settings.logActions,
    };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(VoiceChannelSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save voice channel settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save voice channel settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<VoiceChannelSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? VoiceChannelSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find voice channel settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find voice channel settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled voice channel settings", {
        error,
      });
      return errRes(
        AppError.internal("Failed to count enabled voice channel settings"),
      );
    }
  }
}
