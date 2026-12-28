import { Channel } from "@/modules/channels/domain/entities/Channel.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class ChannelMapper {
  static toDomain(channel: PrismaRow<"Channel">): Channel {
    return Channel.unsafe({
      ...channel,
      guildId: GuildId.unsafe(channel.guildId),
    });
  }
}
