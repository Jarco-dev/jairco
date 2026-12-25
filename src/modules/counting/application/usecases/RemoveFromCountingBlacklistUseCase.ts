import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { RemoveFromCountingBlacklistInput } from "@/modules/counting/application/dtos/CountingBlacklistDto.ts";
import type { CountingBlacklistRepository } from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class RemoveFromCountingBlacklistUseCase
  implements UseCase<RemoveFromCountingBlacklistInput, void>
{
  constructor(
    @inject(DiTypes.counting.CountingBlacklistRepository)
    private blacklist: CountingBlacklistRepository,
  ) {}

  async execute(
    input: RemoveFromCountingBlacklistInput,
  ): Promise<ResultType<void, AppError>> {
    return this.blacklist.deleteById(input.guildId, input.entryId);
  }
}
