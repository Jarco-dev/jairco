import type { CalendarSettingsChanges } from "@/modules/calendar/domain/entities/CalendarSettings.ts";

export interface GetCalendarSettingsInput {
  guildId: string;
}

export interface UpdateCalendarSettingsInput {
  guildId: string;
  changes: CalendarSettingsChanges;
}
