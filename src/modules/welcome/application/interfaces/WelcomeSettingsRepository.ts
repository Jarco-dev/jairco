import type { WelcomeSettings } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface WelcomeSettingsRepository {
  save(
    settings: WelcomeSettings,
  ): Promise<ResultType<WelcomeSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<WelcomeSettings | null, AppError>>;
  /** The number of servers that have it enabled. */
  countEnabled(): Promise<ResultType<number, AppError>>;
}
