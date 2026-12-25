import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetUserCringesInput } from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { Cringe } from "@/modules/cringe/domain/entities/Cringe.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetUserCringesUseCase
  implements UseCase<GetUserCringesInput, Page<Cringe>>
{
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
  ) {}

  async execute(
    input: GetUserCringesInput,
  ): Promise<ResultType<Page<Cringe>, AppError>> {
    return this.cringes.findPageByUser(
      input.guildId,
      input.userId,
      input.direction,
      input.page,
    );
  }
}
