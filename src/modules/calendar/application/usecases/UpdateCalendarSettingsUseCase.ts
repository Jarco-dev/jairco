import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateCalendarSettingsInput } from "@/modules/calendar/application/dtos/CalendarSettingsDto.ts";
import type { CalendarSettingsRepository } from "@/modules/calendar/application/interfaces/CalendarSettingsRepository.ts";
import { GetCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/GetCalendarSettingsUseCase.ts";
import type { CalendarSettings } from "@/modules/calendar/domain/entities/CalendarSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateCalendarSettingsUseCase
  implements UseCase<UpdateCalendarSettingsInput, CalendarSettings>
{
  constructor(
    @inject(DiTypes.calendar.CalendarSettingsRepository)
    private settings: CalendarSettingsRepository,
    @inject(GetCalendarSettingsUseCase)
    private getSettings: GetCalendarSettingsUseCase,
  ) {}

  async execute(
    input: UpdateCalendarSettingsInput,
  ): Promise<ResultType<CalendarSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
