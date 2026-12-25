import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

const TIME_ZONE = "Europe/Amsterdam";

/** A day without a time, stored as midnight UTC. */
export class CalendarDate {
  private constructor(readonly value: Date) {}

  static parse(input: string): ResultType<CalendarDate, AppError> {
    const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(input.trim());
    if (!match) return errRes(AppError.validation("Invalid date format"));

    const [day, month, year] = match.slice(1).map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    if (date.getUTCDate() !== day || date.getUTCMonth() !== month - 1) {
      return errRes(AppError.validation("Date doesn't exist"));
    }
    return okRes(new CalendarDate(date));
  }

  static today(now: Date): CalendarDate {
    const day = new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
    }).format(now);
    return new CalendarDate(new Date(`${day}T00:00:00Z`));
  }
}
