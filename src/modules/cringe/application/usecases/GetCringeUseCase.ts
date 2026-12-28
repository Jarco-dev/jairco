import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetCringeInput } from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { Cringe } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCringeUseCase
  implements UseCase<GetCringeInput, Cringe | null>
{
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
  ) {}

  async execute(
    input: GetCringeInput,
  ): Promise<ResultType<Cringe | null, AppError>> {
    return this.cringes.findById(input.guildId, input.cringeId);
  }
}
