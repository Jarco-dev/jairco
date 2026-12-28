import { GuildSettings } from "@/modules/guilds/domain/entities/GuildSettings.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
import { toSupportedLocale } from "@/shared/kernel/values/locales.ts";

export class GuildSettingsMapper {
  static toDomain(settings: PrismaRow<"GuildSettings">): GuildSettings {
    return GuildSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      locale: toSupportedLocale(settings.locale),
    });
  }
}
