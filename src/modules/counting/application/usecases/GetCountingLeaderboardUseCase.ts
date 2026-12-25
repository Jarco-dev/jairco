import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CountingLeaderboardEntry,
  GetCountingLeaderboardInput,
} from "@/modules/counting/application/dtos/CountingStatsDto.ts";
import type { CountingStatsRepository } from "@/modules/counting/application/interfaces/CountingStatsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCountingLeaderboardUseCase
  implements
    UseCase<GetCountingLeaderboardInput, Page<CountingLeaderboardEntry>>
{
  constructor(
    @inject(DiTypes.counting.CountingStatsRepository)
    private stats: CountingStatsRepository,
  ) {}

  async execute(
    input: GetCountingLeaderboardInput,
  ): Promise<ResultType<Page<CountingLeaderboardEntry>, AppError>> {
    return this.stats.getLeaderboard(input.guildId, input.type, input.page);
  }
}
