import { Guild } from "@/modules/guilds/domain/entities/Guild.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class GuildMapper {
  static toDomain(guild: PrismaRow<"Guild">): Guild {
    return Guild.unsafe({
      id: GuildId.unsafe(guild.id),
      discordId: guild.discordId,
      createdAt: guild.createdAt,
      updatedAt: guild.updatedAt,
    });
  }
}
