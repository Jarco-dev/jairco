import type { CringeSettings } from "@/modules/cringe/domain/entities/CringeSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface CringeSettingsRepository {
  save(settings: CringeSettings): Promise<ResultType<CringeSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CringeSettings | null, AppError>>;
  /** The number of servers that have it enabled. */
  countEnabled(): Promise<ResultType<number, AppError>>;
}
