import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateCountingSettingsInput } from "@/modules/counting/application/dtos/CountingSettingsDto.ts";
import type { CountingSettingsRepository } from "@/modules/counting/application/interfaces/CountingSettingsRepository.ts";
import { GetCountingSettingsUseCase } from "@/modules/counting/application/usecases/GetCountingSettingsUseCase.ts";
import type { CountingSettings } from "@/modules/counting/domain/entities/CountingSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateCountingSettingsUseCase
  implements UseCase<UpdateCountingSettingsInput, CountingSettings>
{
  constructor(
    @inject(DiTypes.counting.CountingSettingsRepository)
    private settings: CountingSettingsRepository,
    @inject(GetCountingSettingsUseCase)
    private getSettings: GetCountingSettingsUseCase,
  ) {}

  async execute(
    input: UpdateCountingSettingsInput,
  ): Promise<ResultType<CountingSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
