import type { CalendarSettings } from "@/modules/calendar/domain/entities/CalendarSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface CalendarSettingsRepository {
  save(
    settings: CalendarSettings,
  ): Promise<ResultType<CalendarSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CalendarSettings | null, AppError>>;
  /** The number of servers that have it enabled. */
  countEnabled(): Promise<ResultType<number, AppError>>;
}
