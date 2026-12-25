import type { RemindersSettings } from "@/modules/reminders/domain/entities/RemindersSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface RemindersSettingsRepository {
  save(
    settings: RemindersSettings,
  ): Promise<ResultType<RemindersSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<RemindersSettings | null, AppError>>;
}
