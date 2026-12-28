import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CalendarSettingsRepository } from "@/modules/calendar/application/interfaces/CalendarSettingsRepository.ts";
import type { CalendarSettings } from "@/modules/calendar/domain/entities/CalendarSettings.ts";
import { CalendarSettingsMapper } from "@/modules/calendar/infrastructure/mappers/CalendarSettingsMapper.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import type { PrismaRepository } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class PrismaCalendarSettingsRepository
  implements CalendarSettingsRepository
{
  private repo: PrismaRepository<"CalendarSettings">;

  constructor(
    @inject(PrismaService) private db: PrismaService,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {
    this.repo = this.db.getRepository("CalendarSettings");
  }

  async save(
    settings: CalendarSettings,
  ): Promise<ResultType<CalendarSettings, AppError>> {
    const guildId = settings.guildId.value;
    const data = { enabled: settings.enabled, autoDelete: settings.autoDelete };

    try {
      const dbSettings = await this.repo.upsert({
        create: { guildId, ...data },
        update: data,
        conflictOn: ["guildId"],
      });
      return okRes(CalendarSettingsMapper.toDomain(dbSettings));
    } catch (error) {
      this.logger.error("Failed to save calendar settings", {
        error,
        guildId,
        data,
      });
      return errRes(AppError.internal("Failed to save calendar settings"));
    }
  }

  async findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CalendarSettings | null, AppError>> {
    try {
      const dbSettings = await this.repo
        .where((row) => row.Guild.some({ discordId: guildDiscordId }))
        .first();
      return okRes(
        dbSettings ? CalendarSettingsMapper.toDomain(dbSettings) : null,
      );
    } catch (error) {
      this.logger.error("Failed to find calendar settings", {
        error,
        guildDiscordId,
      });
      return errRes(AppError.internal("Failed to find calendar settings"));
    }
  }

  async countEnabled(): Promise<ResultType<number, AppError>> {
    try {
      const { total } = await this.repo
        .where({ enabled: true })
        .aggregate((aggregate) => ({ total: aggregate.count() }));
      return okRes(total);
    } catch (error) {
      this.logger.error("Failed to count enabled calendar settings", { error });
      return errRes(
        AppError.internal("Failed to count enabled calendar settings"),
      );
    }
  }
}
