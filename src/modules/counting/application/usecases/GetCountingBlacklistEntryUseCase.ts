import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetCountingBlacklistEntryInput } from "@/modules/counting/application/dtos/CountingBlacklistDto.ts";
import type { CountingBlacklistRepository } from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCountingBlacklistEntryUseCase
  implements
    UseCase<GetCountingBlacklistEntryInput, CountingBlacklistEntry | null>
{
  constructor(
    @inject(DiTypes.counting.CountingBlacklistRepository)
    private blacklist: CountingBlacklistRepository,
  ) {}

  async execute(
    input: GetCountingBlacklistEntryInput,
  ): Promise<ResultType<CountingBlacklistEntry | null, AppError>> {
    return this.blacklist.findById(input.guildId, input.entryId);
  }
}
