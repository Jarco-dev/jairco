import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GetCountingStatisticsInput,
  GetCountingStatisticsOutput,
} from "@/modules/counting/application/dtos/CountingStatsDto.ts";
import type { CountingGameRepository } from "@/modules/counting/application/interfaces/CountingGameRepository.ts";
import type { CountingStatsRepository } from "@/modules/counting/application/interfaces/CountingStatsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCountingStatisticsUseCase
  implements UseCase<GetCountingStatisticsInput, GetCountingStatisticsOutput>
{
  constructor(
    @inject(DiTypes.counting.CountingStatsRepository)
    private stats: CountingStatsRepository,
    @inject(DiTypes.counting.CountingGameRepository)
    private games: CountingGameRepository,
  ) {}

  async execute(
    input: GetCountingStatisticsInput,
  ): Promise<ResultType<GetCountingStatisticsOutput, AppError>> {
    const totals = await this.stats.getTotals(input.guildId);
    if (totals.isErr()) return errRes(totals.error);
    const game = await this.games.findByGuildDiscordId(input.guildId);
    if (game.isErr()) return errRes(game.error);
    return okRes({ ...totals.value, highest: game.value?.highestCount ?? 0 });
  }
}
