import type { CountingGame } from "@/modules/counting/domain/entities/CountingGame.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface CountingGameRepository {
  save(game: CountingGame): Promise<ResultType<CountingGame, AppError>>;
  findByGuildDiscordId(
    guildDiscordId: string,
  ): Promise<ResultType<CountingGame | null, AppError>>;
  /** The current count of the server that is the furthest, 0 without any games. */
  findHighestCurrentCount(): Promise<ResultType<number, AppError>>;
}
