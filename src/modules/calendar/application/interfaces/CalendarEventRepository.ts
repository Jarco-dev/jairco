import type { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { Page } from "@/shared/kernel/types/Page.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface CalendarEventRepository {
  create(event: CalendarEvent): Promise<ResultType<void, AppError>>;
  /** Leaves out events that ended before `endsFrom`, null returns everything. */
  findPage(
    guildDiscordId: string,
    endsFrom: Date | null,
    page: number,
  ): Promise<ResultType<Page<CalendarEvent>, AppError>>;
  deleteById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<void, AppError>>;
  /** Only in servers that delete old events automatically. */
  deleteOld(endedBefore: Date): Promise<ResultType<number, AppError>>;
}
