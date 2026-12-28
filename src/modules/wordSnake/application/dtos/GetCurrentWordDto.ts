export interface GetCurrentWordInput {
  guildId: string;
  channelId: string;
}

/** Null when the channel has no snake in progress. */
export type GetCurrentWordOutput = { word: string; nextLetter: string } | null;
