export interface GetStickerFilterChannelsInput {
  guildId: string;
}

export interface UpdateStickerFilterChannelsInput {
  guildId: string;
  enableIds: string[];
  disableIds: string[];
}

export interface IsStickerFilterEnabledInput {
  guildId: string;
  channelId: string;
}
