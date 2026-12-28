import type { VoiceChannelSettingsChanges } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
export interface GetVoiceChannelSettingsInput {
  guildId: string;
}

export interface UpdateVoiceChannelSettingsInput {
  guildId: string;
  changes: VoiceChannelSettingsChanges;
}
