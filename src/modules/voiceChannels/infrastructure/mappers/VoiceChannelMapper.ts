import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { UserId } from "@/modules/users/domain/values/UserId.ts";
import { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { VoiceAccess } from "@/modules/voiceChannels/domain/values/VoiceAccess.ts";
import type { VoiceUser } from "@/modules/voiceChannels/domain/values/VoiceUser.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

type PrismaVoiceUser = Pick<PrismaRow<"User">, "id" | "discordId">;

export class VoiceChannelMapper {
  static toDomain(
    channel: PrismaRow<"VoiceChannel"> & {
      Owner: PrismaVoiceUser;
      Members: (PrismaRow<"VoiceChannelMember"> & { User: PrismaVoiceUser })[];
    },
  ): PersonalVoiceChannel {
    return PersonalVoiceChannel.unsafe({
      id: channel.id,
      guildId: GuildId.unsafe(channel.guildId),
      discordId: channel.discordId,
      owner: VoiceChannelMapper.toUser(channel.Owner),
      ownerLeftAt: channel.ownerLeftAt,
      locked: channel.locked,
      hidden: channel.hidden,
      dashboardMessageId: channel.dashboardMessageId,
      createdAt: channel.createdAt,
      members: channel.Members.map((member) => ({
        ...VoiceChannelMapper.toUser(member.User),
        access: member.access as VoiceAccess,
      })),
    });
  }

  private static toUser(user: PrismaVoiceUser): VoiceUser {
    return { id: UserId.unsafe(user.id), discordId: user.discordId };
  }
}
