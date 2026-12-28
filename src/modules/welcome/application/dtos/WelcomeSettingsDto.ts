import type { WelcomeSettingsChanges } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";

export interface GetWelcomeSettingsInput {
  guildId: string;
}

export interface UpdateWelcomeSettingsInput {
  guildId: string;
  changes: WelcomeSettingsChanges;
}
