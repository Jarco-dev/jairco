import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { WordSnakeSettings } from "@/modules/wordSnake/domain/entities/WordSnakeSettings.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class WordSnakeSettingsMapper {
  static toDomain(settings: PrismaRow<"WordSnakeSettings">): WordSnakeSettings {
    return WordSnakeSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
      channelId: settings.channelId,
    });
  }
}
