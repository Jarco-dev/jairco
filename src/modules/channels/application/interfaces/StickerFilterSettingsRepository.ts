import type { StickerFilterSettings } from "@/modules/channels/domain/entities/StickerFilterSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface StickerFilterSettingsRepository {
  save(
    settings: StickerFilterSettings,
  ): Promise<ResultType<StickerFilterSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<StickerFilterSettings | null, AppError>>;
  /** The number of servers that have it enabled. */
  countEnabled(): Promise<ResultType<number, AppError>>;
}
