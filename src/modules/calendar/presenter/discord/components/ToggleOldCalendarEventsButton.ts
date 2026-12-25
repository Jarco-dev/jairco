import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class ToggleOldCalendarEventsButton extends ButtonHandler {
  static readonly NAME = "toggleOldCalendarEvents";
  readonly name = ToggleOldCalendarEventsButton.NAME;

  constructor(
    @inject(DiTypes.calendar.CalendarPanel)
    private panel: Panel<CalendarPanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    includeOld = false,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(ToggleOldCalendarEventsButton.NAME, stateId).encoded,
      )
      .setLabel(
        t.get(
          includeOld
            ? "messages.calendar.hideOld"
            : "messages.calendar.showOld",
        ),
      )
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleOldCalendarEventsButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ViewCalendar;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    return this.panel.update(i, stateId, {
      includeOld: !state.value.data.includeOld,
      page: 0,
    });
  }
}
