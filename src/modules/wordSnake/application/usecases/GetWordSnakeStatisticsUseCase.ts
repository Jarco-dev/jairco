import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetWordSnakeStatisticsInput,
  GetWordSnakeStatisticsOutput,
} from "@/modules/wordSnake/application/dtos/WordSnakeStatsDto.ts";
import type { WordSnakeGameRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeGameRepository.ts";
import type { WordSnakeStatsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeStatsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetWordSnakeStatisticsUseCase
  implements UseCase<GetWordSnakeStatisticsInput, GetWordSnakeStatisticsOutput>
{
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeStatsRepository)
    private stats: WordSnakeStatsRepository,
    @inject(DiTypes.wordSnake.WordSnakeGameRepository)
    private games: WordSnakeGameRepository,
  ) {}

  async execute(
    input: GetWordSnakeStatisticsInput,
  ): Promise<ResultType<GetWordSnakeStatisticsOutput, AppError>> {
    const totals = await this.stats.getTotals(input.guildId);
    if (totals.isErr()) return errRes(totals.error);
    const game = await this.games.findByGuildDiscordId(input.guildId);
    if (game.isErr()) return errRes(game.error);
    return okRes({ ...totals.value, highest: game.value?.highestLength ?? 0 });
  }
}
