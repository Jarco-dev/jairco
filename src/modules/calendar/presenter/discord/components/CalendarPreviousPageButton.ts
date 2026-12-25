import type { ButtonInteraction } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageButton } from "@/shared/presenter/discord/components/PageButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CalendarPreviousPageButton extends PageButton {
  static readonly NAME = "calendarPreviousPage";
  readonly name = CalendarPreviousPageButton.NAME;
  readonly direction = "previous";

  constructor(
    @inject(DiTypes.calendar.CalendarPanel)
    private panel: Panel<CalendarPanelData>,
  ) {
    super();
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
      page: Math.max(0, state.value.data.page - 1),
    });
  }
}
