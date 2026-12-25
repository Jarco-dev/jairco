import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { VoiceAccess } from "@/modules/voiceChannels/domain/values/VoiceAccess.ts";
import type { VoiceActor } from "@/modules/voiceChannels/domain/values/VoiceActor.ts";
export interface CreateVoiceChannelInput {
  guildId: string;
  channelId: string;
  ownerId: string;
  locked: boolean;
  hidden: boolean;
}

export interface VoiceChannelInput {
  channelId: string;
}

export interface GetOwnedVoiceChannelInput {
  guildId: string;
  ownerId: string;
}

export interface GetVoiceChannelsInput {
  guildId: string;
}

export interface UpdateVoiceRestrictionsInput extends VoiceChannelInput {
  actor: VoiceActor;
  locked?: boolean;
  hidden?: boolean;
}

export interface UpdateVoiceAccessInput extends VoiceChannelInput {
  actor: VoiceActor;
  access: VoiceAccess;
  addUserIds: string[];
  removeUserIds: string[];
}

export interface RevokeVoiceAccessInput extends VoiceChannelInput {
  actor: VoiceActor;
  targetId: string;
}

export interface TransferVoiceChannelInput extends VoiceChannelInput {
  guildId: string;
  actor: VoiceActor;
  targetId: string;
}

export interface ClaimVoiceChannelInput extends VoiceChannelInput {
  guildId: string;
  actor: VoiceActor;
  /** The users that are in the call. */
  presentIds: string[];
}

export interface SetVoiceOwnerPresenceInput extends VoiceChannelInput {
  presentIds: string[];
}

export interface SetVoiceDashboardMessageInput extends VoiceChannelInput {
  messageId: string;
}

export interface RestoreVoiceChannelInput {
  channelId: string;
  /** The channel as it was before the change. */
  previous: PersonalVoiceChannel;
}
