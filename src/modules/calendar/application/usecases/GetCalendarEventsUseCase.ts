import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetCalendarEventsInput } from "@/modules/calendar/application/dtos/CalendarEventDto.ts";
import type { CalendarEventRepository } from "@/modules/calendar/application/interfaces/CalendarEventRepository.ts";
import type { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import { CalendarDate } from "@/modules/calendar/domain/values/CalendarDate.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetCalendarEventsUseCase
  implements UseCase<GetCalendarEventsInput, Page<CalendarEvent>>
{
  constructor(
    @inject(DiTypes.calendar.CalendarEventRepository)
    private events: CalendarEventRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: GetCalendarEventsInput,
  ): Promise<ResultType<Page<CalendarEvent>, AppError>> {
    const endsFrom = input.includeOld
      ? null
      : CalendarDate.today(this.dates.now()).value;
    return this.events.findPage(input.guildId, endsFrom, input.page);
  }
}
