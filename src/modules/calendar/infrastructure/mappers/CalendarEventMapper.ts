import { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CalendarEventMapper {
  static toDomain(event: PrismaRow<"CalendarEvent">): CalendarEvent {
    return CalendarEvent.unsafe({
      ...event,
      guildId: GuildId.unsafe(event.guildId),
      endDate: event.endDate === null ? null : new Date(event.endDate),
    });
  }

  static toDbDate(date: Date): string {
    return date.toISOString().slice(0, 10);
  }
}
