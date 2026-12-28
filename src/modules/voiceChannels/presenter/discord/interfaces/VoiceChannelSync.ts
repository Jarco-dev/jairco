import type { VoiceChannel } from "discord.js";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
export interface VoiceBanChanges {
  ban?: string[];
  unban?: string[];
}

export interface VoiceSyncOptions {
  bans?: VoiceBanChanges;
  /** Restored when the permissions can't be changed, the dashboard isn't updated then. */
  previous?: PersonalVoiceChannel;
}

export interface VoiceChannelSync {
  /**
   * Makes the permissions and the dashboard in the side chat match the stored channel.
   * Returns whether the permissions could be changed.
   */
  sync(channel: VoiceChannel, options?: VoiceSyncOptions): Promise<boolean>;
  forget(channelId: string): void;
}
