import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { RemindersSettingsRepository } from "@/modules/reminders/application/interfaces/RemindersSettingsRepository.ts";
import type { RemindersSettings } from "@/modules/reminders/domain/entities/RemindersSettings.ts";
import { RemindersSettingsMapper } from "@/modules/reminders/infrastructure/mappers/RemindersSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaRemindersSettingsRepository
  implements RemindersSettingsRepository
{
  private repo: PrismaRepository<"RemindersSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("RemindersSettings");
  }

  async save(
    settings: RemindersSettings,
  ): Promise<ResultType<RemindersSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { enabled: settings.enabled };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(RemindersSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save reminders settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save reminders settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<RemindersSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? RemindersSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find reminders settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find reminders settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled reminders settings", {
        error,
      });
      return errRes(
        AppError.internal("Failed to count enabled reminders settings"),
      );
    }
  }
}
