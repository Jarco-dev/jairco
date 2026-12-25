import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CountingUserStats,
  GetCountingUserStatsInput,
} from "@/modules/counting/application/dtos/CountingStatsDto.ts";
import type { CountingStatsRepository } from "@/modules/counting/application/interfaces/CountingStatsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCountingUserStatsUseCase
  implements UseCase<GetCountingUserStatsInput, CountingUserStats>
{
  constructor(
    @inject(DiTypes.counting.CountingStatsRepository)
    private stats: CountingStatsRepository,
  ) {}

  async execute(
    input: GetCountingUserStatsInput,
  ): Promise<ResultType<CountingUserStats, AppError>> {
    return this.stats.getUserStats(input.guildId, input.userId);
  }
}
