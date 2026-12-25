import { CringeSettings } from "@/modules/cringe/domain/entities/CringeSettings.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CringeSettingsMapper {
  static toDomain(settings: PrismaRow<"CringeSettings">): CringeSettings {
    return CringeSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
    });
  }
}
