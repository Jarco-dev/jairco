export interface GetCountingBlacklistInput {
  guildId: string;
  page: number;
}

export interface GetCountingBlacklistEntryInput {
  guildId: string;
  entryId: number;
}

export interface AddToCountingBlacklistInput {
  guildId: string;
  userId: string;
  givenByUserId: string;
  reason: string | null;
}

export interface RemoveFromCountingBlacklistInput {
  guildId: string;
  entryId: number;
}
