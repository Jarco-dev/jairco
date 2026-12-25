import type { RemindersSettingsChanges } from "@/modules/reminders/domain/entities/RemindersSettings.ts";

export interface GetRemindersSettingsInput {
  guildId: string;
}

export interface UpdateRemindersSettingsInput {
  guildId: string;
  changes: RemindersSettingsChanges;
}
