import { CountingSettings } from "@/modules/counting/domain/entities/CountingSettings.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CountingSettingsMapper {
  static toDomain(settings: PrismaRow<"CountingSettings">): CountingSettings {
    return CountingSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
      channelId: settings.channelId,
    });
  }
}
