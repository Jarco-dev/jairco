import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { WelcomeSettings } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class WelcomeSettingsMapper {
  static toDomain(settings: PrismaRow<"WelcomeSettings">): WelcomeSettings {
    return WelcomeSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
      channelId: settings.channelId,
      message: settings.message,
    });
  }
}
