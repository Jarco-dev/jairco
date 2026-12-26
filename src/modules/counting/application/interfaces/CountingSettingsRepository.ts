import type { CountingSettings } from "@/modules/counting/domain/entities/CountingSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface CountingSettingsRepository {
  save(
    settings: CountingSettings,
  ): Promise<ResultType<CountingSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CountingSettings | null, AppError>>;
  /** The number of servers that have it enabled. */
  countEnabled(): Promise<ResultType<number, AppError>>;
}
