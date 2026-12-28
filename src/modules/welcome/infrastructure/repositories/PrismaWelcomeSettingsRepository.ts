import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { WelcomeSettingsRepository } from "@/modules/welcome/application/interfaces/WelcomeSettingsRepository.ts";
import type { WelcomeSettings } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";
import { WelcomeSettingsMapper } from "@/modules/welcome/infrastructure/mappers/WelcomeSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaWelcomeSettingsRepository
  implements WelcomeSettingsRepository
{
  private repo: PrismaRepository<"WelcomeSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("WelcomeSettings");
  }

  async save(
    settings: WelcomeSettings,
  ): Promise<ResultType<WelcomeSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = {
      enabled: settings.enabled,
      channelId: settings.channelId,
      message: settings.message,
    };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(WelcomeSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save welcome settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save welcome settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<WelcomeSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? WelcomeSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find welcome settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find welcome settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled welcome settings", { error });
      return errRes(
        AppError.internal("Failed to count enabled welcome settings"),
      );
    }
  }
}
