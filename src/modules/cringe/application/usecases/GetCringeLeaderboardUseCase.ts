import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CringeLeaderboardEntry,
  GetCringeLeaderboardInput,
} from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import { CRINGE_RULES } from "@/modules/cringe/domain/rules/CringeRules.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCringeLeaderboardUseCase
  implements UseCase<GetCringeLeaderboardInput, Page<CringeLeaderboardEntry>>
{
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: GetCringeLeaderboardInput,
  ): Promise<ResultType<Page<CringeLeaderboardEntry>, AppError>> {
    let since: Date | null = null;
    const days = CRINGE_RULES.PERIOD_DAYS[input.period];
    if (days !== null) {
      since = this.dates.now();
      since.setDate(since.getDate() - days);
    }
    return this.cringes.getLeaderboard(
      input.guildId,
      input.direction,
      since,
      input.page,
    );
  }
}
