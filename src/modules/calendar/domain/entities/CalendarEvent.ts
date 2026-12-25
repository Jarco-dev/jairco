import { CALENDAR_EVENT_RULES } from "@/modules/calendar/domain/rules/CalendarEventRules.ts";
import type { GuildId } from "@/modules/guilds/domain/values/GuildId.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

interface CalendarEventProps {
  id?: number;
  guildId: GuildId;
  date: string;
  description: string;
  organisers: string;
  endDate: Date | null;
  createdAt: Date;
}

export class CalendarEvent {
  private constructor(private readonly props: CalendarEventProps) {}

  static create(
    props: CalendarEventProps,
  ): ResultType<CalendarEvent, AppError> {
    const texts: [string, number][] = [
      [props.date, CALENDAR_EVENT_RULES.MAX_DATE_LENGTH],
      [props.description, CALENDAR_EVENT_RULES.MAX_DESCRIPTION_LENGTH],
      [props.organisers, CALENDAR_EVENT_RULES.MAX_ORGANISERS_LENGTH],
    ];
    if (
      texts.some(
        ([text, maxLength]) =>
          text.trim().length === 0 || text.length > maxLength,
      )
    ) {
      return errRes(AppError.validation("Invalid calendar event"));
    }
    return okRes(new CalendarEvent(props));
  }

  static unsafe(props: CalendarEventProps): CalendarEvent {
    return new CalendarEvent(props);
  }

  get id(): number | undefined {
    return this.props.id;
  }

  get guildId(): GuildId {
    return this.props.guildId;
  }

  get date(): string {
    return this.props.date;
  }

  get description(): string {
    return this.props.description;
  }

  get organisers(): string {
    return this.props.organisers;
  }

  get endDate(): Date | null {
    return this.props.endDate;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }
}
