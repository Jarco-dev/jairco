import { CalendarSettings } from "@/modules/calendar/domain/entities/CalendarSettings.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CalendarSettingsMapper {
  static toDomain(settings: PrismaRow<"CalendarSettings">): CalendarSettings {
    return CalendarSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
      autoDelete: settings.autoDelete,
    });
  }
}
