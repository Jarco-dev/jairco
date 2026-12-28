import type { GuildSettings } from "@/modules/guilds/domain/entities/GuildSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface GuildSettingsRepository {
  save(settings: GuildSettings): Promise<ResultType<GuildSettings, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<GuildSettings | null, AppError>>;
}
