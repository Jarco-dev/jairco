import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { UserId } from "@/modules/users/domain/values/UserId.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface NewCountingBlacklistEntry {
  guildId: GuildId;
  userId: UserId;
  givenById: UserId;
  reason: string | null;
  createdAt: Date;
}

export interface CountingBlacklistRepository {
  /** Returns false when the user is already blacklisted. */
  add(entry: NewCountingBlacklistEntry): Promise<ResultType<boolean, AppError>>;
  exists(
    guildDiscordId: string,
    userDiscordId: string,
  ): Promise<ResultType<boolean, AppError>>;
  findById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<CountingBlacklistEntry | null, AppError>>;
  findPage(
    guildDiscordId: string,
    page: number,
  ): Promise<ResultType<Page<CountingBlacklistEntry>, AppError>>;
  deleteById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<void, AppError>>;
}
