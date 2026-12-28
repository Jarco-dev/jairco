import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateWelcomeSettingsInput } from "@/modules/welcome/application/dtos/WelcomeSettingsDto.ts";
import type { WelcomeSettingsRepository } from "@/modules/welcome/application/interfaces/WelcomeSettingsRepository.ts";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import type { WelcomeSettings } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateWelcomeSettingsUseCase
  implements UseCase<UpdateWelcomeSettingsInput, WelcomeSettings>
{
  constructor(
    @inject(DiTypes.welcome.WelcomeSettingsRepository)
    private settings: WelcomeSettingsRepository,
    @inject(GetWelcomeSettingsUseCase)
    private getSettings: GetWelcomeSettingsUseCase,
  ) {}

  async execute(
    input: UpdateWelcomeSettingsInput,
  ): Promise<ResultType<WelcomeSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
