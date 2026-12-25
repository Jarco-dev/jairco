import { StickerFilterSettings } from "@/modules/channels/domain/entities/StickerFilterSettings.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class StickerFilterSettingsMapper {
  static toDomain(
    settings: PrismaRow<"StickerFilterSettings">,
  ): StickerFilterSettings {
    return StickerFilterSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
    });
  }
}
