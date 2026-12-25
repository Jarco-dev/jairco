import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetCountingBlacklistInput } from "@/modules/counting/application/dtos/CountingBlacklistDto.ts";
import type { CountingBlacklistRepository } from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import type { CountingBlacklistEntry } from "@/modules/counting/domain/entities/CountingBlacklistEntry.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCountingBlacklistUseCase
  implements UseCase<GetCountingBlacklistInput, Page<CountingBlacklistEntry>>
{
  constructor(
    @inject(DiTypes.counting.CountingBlacklistRepository)
    private blacklist: CountingBlacklistRepository,
  ) {}

  async execute(
    input: GetCountingBlacklistInput,
  ): Promise<ResultType<Page<CountingBlacklistEntry>, AppError>> {
    return this.blacklist.findPage(input.guildId, input.page);
  }
}
