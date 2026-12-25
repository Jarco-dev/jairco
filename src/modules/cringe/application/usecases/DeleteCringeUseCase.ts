import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetCringeInput } from "@/modules/cringe/application/dtos/CringeDto.ts";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class DeleteCringeUseCase implements UseCase<GetCringeInput, void> {
  constructor(
    @inject(DiTypes.cringe.CringeRepository) private cringes: CringeRepository,
  ) {}

  async execute(input: GetCringeInput): Promise<ResultType<void, AppError>> {
    return this.cringes.deleteById(input.guildId, input.cringeId);
  }
}
