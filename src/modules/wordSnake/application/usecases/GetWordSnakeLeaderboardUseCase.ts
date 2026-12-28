import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetWordSnakeLeaderboardInput,
  WordSnakeLeaderboardEntry,
} from "@/modules/wordSnake/application/dtos/WordSnakeStatsDto.ts";
import type { WordSnakeStatsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeStatsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetWordSnakeLeaderboardUseCase
  implements
    UseCase<GetWordSnakeLeaderboardInput, Page<WordSnakeLeaderboardEntry>>
{
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeStatsRepository)
    private stats: WordSnakeStatsRepository,
  ) {}

  async execute(
    input: GetWordSnakeLeaderboardInput,
  ): Promise<ResultType<Page<WordSnakeLeaderboardEntry>, AppError>> {
    return this.stats.getLeaderboard(input.guildId, input.type, input.page);
  }
}
