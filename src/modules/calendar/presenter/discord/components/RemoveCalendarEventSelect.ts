import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { RemoveCalendarEventUseCase } from "@/modules/calendar/application/usecases/RemoveCalendarEventUseCase.ts";
import type { CalendarEvent } from "@/modules/calendar/domain/entities/CalendarEvent.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class RemoveCalendarEventSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "removeCalendarEventSelect";
  readonly name = RemoveCalendarEventSelect.NAME;

  constructor(
    @inject(DiTypes.calendar.CalendarPanel)
    private panel: Panel<CalendarPanelData>,
    @inject(RemoveCalendarEventUseCase)
    private removeEvent: RemoveCalendarEventUseCase,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    events: CalendarEvent[] = [],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(
        CustomId.encode(RemoveCalendarEventSelect.NAME, stateId).encoded,
      )
      .setPlaceholder(t.get("messages.calendar.remove"))
      .addOptions(
        events.map((event) => ({
          label: `#${event.id} ${event.date}`.slice(0, 100),
          description: event.description.slice(0, 100),
          value: `${event.id}`,
        })),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return RemoveCalendarEventSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.RemoveFromCalendar;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const removed = await this.removeEvent.execute({
      guildId: i.guildId,
      eventId: Number(i.values[0]),
    });
    if (removed.isErr()) return errRes(removed.error);
    return this.panel.update(i, stateId);
  }
}
