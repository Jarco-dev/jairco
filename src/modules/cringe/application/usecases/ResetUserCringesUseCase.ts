import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { ResetUserCringesInput } from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class ResetUserCringesUseCase
  implements UseCase<ResetUserCringesInput, void>
{
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
  ) {}

  async execute(
    input: ResetUserCringesInput,
  ): Promise<ResultType<void, AppError>> {
    return this.cringes.deleteAllByUser(
      input.guildId,
      input.userId,
      input.direction,
    );
  }
}
