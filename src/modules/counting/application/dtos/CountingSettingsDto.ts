import type { CountingSettingsChanges } from "@/modules/counting/domain/entities/CountingSettings.ts";

export interface GetCountingSettingsInput {
  guildId: string;
}

export interface UpdateCountingSettingsInput {
  guildId: string;
  changes: CountingSettingsChanges;
}
