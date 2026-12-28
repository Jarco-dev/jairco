import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { CalendarPageSelectModal } from "@/modules/calendar/presenter/discord/components/CalendarPageSelectModal.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectButton } from "@/shared/presenter/discord/components/PageSelectButton.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CalendarPageSelectButton extends PageSelectButton<CalendarPanelData> {
  static readonly NAME = "calendarPageSelect";
  readonly name = CalendarPageSelectButton.NAME;
  protected readonly modalName = CalendarPageSelectModal.NAME;

  constructor(
    @inject(DiTypes.calendar.CalendarPanel)
    protected readonly panel: Panel<CalendarPanelData>,
    @inject(DiTypes.shared.Translator)
    protected readonly translator: Translator,
  ) {
    super();
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ViewCalendar;
  }
}
