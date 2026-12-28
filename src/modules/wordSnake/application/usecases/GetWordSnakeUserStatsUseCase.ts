import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetWordSnakeUserStatsInput,
  WordSnakeUserStats,
} from "@/modules/wordSnake/application/dtos/WordSnakeStatsDto.ts";
import type { WordSnakeStatsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeStatsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetWordSnakeUserStatsUseCase
  implements UseCase<GetWordSnakeUserStatsInput, WordSnakeUserStats>
{
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeStatsRepository)
    private stats: WordSnakeStatsRepository,
  ) {}

  async execute(
    input: GetWordSnakeUserStatsInput,
  ): Promise<ResultType<WordSnakeUserStats, AppError>> {
    return this.stats.getUserStats(input.guildId, input.userId);
  }
}
