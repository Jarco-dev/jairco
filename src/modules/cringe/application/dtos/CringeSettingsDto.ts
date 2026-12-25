import type { CringeSettingsChanges } from "@/modules/cringe/domain/entities/CringeSettings.ts";

export interface GetCringeSettingsInput {
  guildId: string;
}

export interface UpdateCringeSettingsInput {
  guildId: string;
  changes: CringeSettingsChanges;
}
