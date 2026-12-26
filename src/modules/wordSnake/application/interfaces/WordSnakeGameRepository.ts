import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import type { WordSnakeGame } from "@/modules/wordSnake/domain/entities/WordSnakeGame.ts";
import type { SnakeWord } from "@/modules/wordSnake/domain/values/SnakeWord.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface WordSnakeGameRepository {
  /** Also stores the current word as used, or clears the used words once the snake ended. */
  save(game: WordSnakeGame): Promise<ResultType<void, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<WordSnakeGame | null, AppError>>;
  /** The length of the longest current snake of all servers, 0 without any games. */
  findLongestCurrentLength(): Promise<ResultType<number, AppError>>;
  isWordUsed(
    guildId: GuildId,
    word: SnakeWord,
  ): Promise<ResultType<boolean, AppError>>;
}
