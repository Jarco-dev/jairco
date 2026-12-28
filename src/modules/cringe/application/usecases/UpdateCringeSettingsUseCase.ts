import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateCringeSettingsInput } from "@/modules/cringe/application/dtos/CringeSettingsDto.ts";
import type { CringeSettingsRepository } from "@/modules/cringe/application/interfaces/CringeSettingsRepository.ts";
import { GetCringeSettingsUseCase } from "@/modules/cringe/application/usecases/GetCringeSettingsUseCase.ts";
import type { CringeSettings } from "@/modules/cringe/domain/entities/CringeSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateCringeSettingsUseCase
  implements UseCase<UpdateCringeSettingsInput, CringeSettings>
{
  constructor(
    @inject(DiTypes.cringe.CringeSettingsRepository)
    private settings: CringeSettingsRepository,
    @inject(GetCringeSettingsUseCase)
    private getSettings: GetCringeSettingsUseCase,
  ) {}

  async execute(
    input: UpdateCringeSettingsInput,
  ): Promise<ResultType<CringeSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
