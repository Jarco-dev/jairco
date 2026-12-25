import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateRemindersSettingsInput } from "@/modules/reminders/application/dtos/RemindersSettingsDto.ts";
import type { RemindersSettingsRepository } from "@/modules/reminders/application/interfaces/RemindersSettingsRepository.ts";
import { GetRemindersSettingsUseCase } from "@/modules/reminders/application/usecases/GetRemindersSettingsUseCase.ts";
import type { RemindersSettings } from "@/modules/reminders/domain/entities/RemindersSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateRemindersSettingsUseCase
  implements UseCase<UpdateRemindersSettingsInput, RemindersSettings>
{
  constructor(
    @inject(DiTypes.reminders.RemindersSettingsRepository)
    private settings: RemindersSettingsRepository,
    @inject(GetRemindersSettingsUseCase)
    private getSettings: GetRemindersSettingsUseCase,
  ) {}

  async execute(
    input: UpdateRemindersSettingsInput,
  ): Promise<ResultType<RemindersSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
