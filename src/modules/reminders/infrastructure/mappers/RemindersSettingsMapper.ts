import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { RemindersSettings } from "@/modules/reminders/domain/entities/RemindersSettings.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class RemindersSettingsMapper {
  static toDomain(settings: PrismaRow<"RemindersSettings">): RemindersSettings {
    return RemindersSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
    });
  }
}
