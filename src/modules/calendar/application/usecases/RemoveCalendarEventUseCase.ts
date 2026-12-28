import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { RemoveCalendarEventInput } from "@/modules/calendar/application/dtos/CalendarEventDto.ts";
import type { CalendarEventRepository } from "@/modules/calendar/application/interfaces/CalendarEventRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class RemoveCalendarEventUseCase
  implements UseCase<RemoveCalendarEventInput, void>
{
  constructor(
    @inject(DiTypes.calendar.CalendarEventRepository)
    private events: CalendarEventRepository,
  ) {}

  async execute(
    input: RemoveCalendarEventInput,
  ): Promise<ResultType<void, AppError>> {
    return this.events.deleteById(input.guildId, input.eventId);
  }
}
