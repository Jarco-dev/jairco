export interface PunishChangedCountInput {
  guildId: string;
  channelId: string;
  userId: string;
  botUserId: string;
  reason: string;
}

/** Null when the message isn't part of an active counting game. */
export type PunishChangedCountOutput = { currentCount: number } | null;
