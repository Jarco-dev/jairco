import type { ChatInputCommandInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCalendarEventsUseCase } from "@/modules/calendar/application/usecases/GetCalendarEventsUseCase.ts";
import { CalendarPanelMessage } from "@/modules/calendar/presenter/discord/messages/CalendarPanelMessage.ts";
import {
  type CalendarPanelData,
  CalendarPanelState,
} from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { State } from "@/shared/application/interfaces/State.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { AppPermissionBitField } from "@/shared/kernel/values/AppPermissionBitField.ts";
import type { ComponentInteraction } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { BasePanel } from "@/shared/presenter/discord/services/BasePanel.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";

@injectable()
export class CalendarPanelService extends BasePanel<CalendarPanelData> {
  protected readonly definition = CalendarPanelState;

  constructor(
    @inject(StateService) states: StateService,
    @inject(DiTypes.shared.Translator) translator: Translator,
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(GetCalendarEventsUseCase)
    private getEvents: GetCalendarEventsUseCase,
  ) {
    super(states, translator);
  }

  protected async render(
    i: ChatInputCommandInteraction | ComponentInteraction,
    t: LocaleTranslator,
    state: State<CalendarPanelData>,
  ): Promise<ResultType<MessageResponse, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const { includeOld, page } = state.data;
    const events = await this.getEvents.execute({
      guildId: i.guildId,
      includeOld,
      page,
    });
    if (events.isErr()) return errRes(events.error);
    const permissions = await this.permissions.getPermissions(i);
    if (permissions.isErr()) return errRes(permissions.error);
    return okRes(
      new CalendarPanelMessage(t, state, events.value, {
        canAdd: permissions.value.has(
          AppPermissionBitField.Flags.AddToCalendar,
        ),
        canRemove: permissions.value.has(
          AppPermissionBitField.Flags.RemoveFromCalendar,
        ),
      }).build(),
    );
  }
}
