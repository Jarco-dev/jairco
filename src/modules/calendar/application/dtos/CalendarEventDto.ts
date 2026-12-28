import type { CalendarDate } from "@/modules/calendar/domain/values/CalendarDate.ts";

export interface GetCalendarEventsInput {
  guildId: string;
  includeOld: boolean;
  page: number;
}

export interface AddCalendarEventInput {
  guildId: string;
  date: string;
  description: string;
  organisers: string;
  endDate: CalendarDate | null;
}

export interface RemoveCalendarEventInput {
  guildId: string;
  eventId: number;
}
