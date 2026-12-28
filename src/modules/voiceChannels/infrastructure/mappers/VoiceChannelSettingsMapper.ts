import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";
export class VoiceChannelSettingsMapper {
  static toDomain(
    settings: PrismaRow<"VoiceChannelSettings">,
  ): VoiceChannelSettings {
    return VoiceChannelSettings.unsafe({
      guildId: GuildId.unsafe(settings.guildId),
      enabled: settings.enabled,
      triggerChannelId: settings.triggerChannelId,
      categoryId: settings.categoryId,
      nameTemplate: settings.nameTemplate,
      userLimit: settings.userLimit,
      locked: settings.locked,
      hidden: settings.hidden,
      claimDelayMinutes: settings.claimDelayMinutes,
      logPresence: settings.logPresence,
      logActions: settings.logActions,
    });
  }
}
