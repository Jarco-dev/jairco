import type { Guild } from "@/modules/guilds/domain/entities/Guild.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface GuildRepository {
  save(guild: Guild): Promise<ResultType<Guild, AppError>>;
  /** Returns the id of the guild, creates it when it isn't stored yet. */
  ensure(discordId: string, now: Date): Promise<ResultType<GuildId, AppError>>;
  findById(id: GuildId): Promise<ResultType<Guild | null, AppError>>;
  findByDiscordId(
    discordId: string,
  ): Promise<ResultType<Guild | null, AppError>>;
  deleteById(id: GuildId): Promise<ResultType<void, AppError>>;
}
