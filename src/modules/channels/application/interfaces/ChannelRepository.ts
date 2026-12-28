import type { Channel } from "@/modules/channels/domain/entities/Channel.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface ChannelRepository {
  saveAll(channels: Channel[]): Promise<ResultType<void, AppError>>;
  findByDiscordId(
    discordId: string,
  ): Promise<ResultType<Channel | null, AppError>>;
  findAllWithStickerFilter(
    guildDiscordId: string,
  ): Promise<ResultType<Channel[], AppError>>;
}
