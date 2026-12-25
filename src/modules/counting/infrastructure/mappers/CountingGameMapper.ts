import { CountingGame } from "@/modules/counting/domain/entities/CountingGame.ts";
import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class CountingGameMapper {
  static toDomain(game: PrismaRow<"CountingGame">): CountingGame {
    return CountingGame.unsafe({
      ...game,
      guildId: GuildId.unsafe(game.guildId),
    });
  }
}
