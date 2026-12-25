import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CalendarEventRepository } from "@/modules/calendar/application/interfaces/CalendarEventRepository.ts";
import { CalendarDate } from "@/modules/calendar/domain/values/CalendarDate.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class DeleteOldCalendarEventsUseCase implements UseCase<void, number> {
  constructor(
    @inject(DiTypes.calendar.CalendarEventRepository)
    private events: CalendarEventRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(): Promise<ResultType<number, AppError>> {
    return this.events.deleteOld(CalendarDate.today(this.dates.now()).value);
  }
}
