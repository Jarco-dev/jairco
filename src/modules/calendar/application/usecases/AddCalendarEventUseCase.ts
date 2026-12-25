import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { AddCalendarEventInput } from "@/modules/calendar/application/dtos/CalendarEventDto.ts";
import type { CalendarEventRepository } from "@/modules/calendar/application/interfaces/CalendarEventRepository.ts";
import { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class AddCalendarEventUseCase
  implements UseCase<AddCalendarEventInput, void>
{
  constructor(
    @inject(DiTypes.calendar.CalendarEventRepository)
    private events: CalendarEventRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: AddCalendarEventInput,
  ): Promise<ResultType<void, AppError>> {
    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);

    const event = CalendarEvent.create({
      guildId: guildId.value,
      date: input.date.trim(),
      description: input.description.trim(),
      organisers: input.organisers.trim(),
      endDate: input.endDate?.value ?? null,
      createdAt: now,
    });
    if (event.isErr()) return errRes(event.error);
    return this.events.create(event.value);
  }
}
