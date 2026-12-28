import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  CringeStatistics,
  GetCringeStatisticsInput,
} from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCringeStatisticsUseCase
  implements UseCase<GetCringeStatisticsInput, CringeStatistics>
{
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
  ) {}

  async execute(
    input: GetCringeStatisticsInput,
  ): Promise<ResultType<CringeStatistics, AppError>> {
    return this.cringes.getStatistics(input.guildId);
  }
}
