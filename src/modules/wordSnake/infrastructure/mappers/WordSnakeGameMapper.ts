import { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { WordSnakeGame } from "@/modules/wordSnake/domain/entities/WordSnakeGame.ts";
import type { PrismaRow } from "@/shared/infrastructure/persistence/prisma/types/PrismaTypes.ts";

export class WordSnakeGameMapper {
  static toDomain(game: PrismaRow<"WordSnakeGame">): WordSnakeGame {
    return WordSnakeGame.unsafe({
      ...game,
      guildId: GuildId.unsafe(game.guildId),
    });
  }
}
