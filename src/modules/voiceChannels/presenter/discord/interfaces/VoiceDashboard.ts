import type {
  ButtonInteraction,
  ChatInputCommandInteraction,
  VoiceChannel,
} from "discord.js";
import type { VoiceSyncOptions } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
export interface VoiceUpdateOptions extends VoiceSyncOptions {
  /** What the message that was used shows, "none" leaves it as it is. */
  view?: "dashboard" | "people" | "none";
  /** Changes that only exist in Discord. */
  apply?: () => Promise<unknown>;
}

export interface VoiceDashboard {
  open(
    i: ChatInputCommandInteraction,
    channel: VoiceChannel,
  ): Promise<ResultType<void, AppError>>;
  openPeople(
    i: ButtonInteraction,
    channel: VoiceChannel,
  ): Promise<ResultType<void, AppError>>;
  /** Answers the interaction, and applies the changes to Discord. When that fails it only shows an error, and returns false. */
  update(
    i: ComponentInteraction,
    channel: VoiceChannel,
    options?: VoiceUpdateOptions,
  ): Promise<ResultType<boolean, AppError>>;
}
