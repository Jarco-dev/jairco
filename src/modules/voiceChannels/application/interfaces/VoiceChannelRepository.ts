import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
export interface VoiceChannelRepository {
  save(channel: PersonalVoiceChannel): Promise<ResultType<void, AppError>>;
  findByDiscordId(
    discordId: string,
  ): Promise<ResultType<PersonalVoiceChannel | null, AppError>>;
  findByOwner(
    guildDiscordId: string,
    ownerDiscordId: string,
  ): Promise<ResultType<PersonalVoiceChannel | null, AppError>>;
  findAllByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<PersonalVoiceChannel[], AppError>>;
  /** Also succeeds when it was already deleted. */
  deleteByDiscordId(discordId: string): Promise<ResultType<void, AppError>>;
  countAll(): Promise<ResultType<number, AppError>>;
}
