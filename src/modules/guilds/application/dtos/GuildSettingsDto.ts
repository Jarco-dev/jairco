import type { GuildSettingsChanges } from "@/modules/guilds/domain/entities/GuildSettings.ts";

export interface GetGuildSettingsInput {
  guildId: string;
}

export interface UpdateGuildSettingsInput {
  guildId: string;
  changes: GuildSettingsChanges;
}
