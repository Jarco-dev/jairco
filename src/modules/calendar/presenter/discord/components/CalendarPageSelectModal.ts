import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { PageSelectModal } from "@/shared/presenter/discord/components/PageSelectModal.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";

@injectable()
export class CalendarPageSelectModal extends PageSelectModal<CalendarPanelData> {
  static readonly NAME = "calendarPageSelectModal";
  readonly name = CalendarPageSelectModal.NAME;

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

  protected getChanges(page: number): Partial<CalendarPanelData> {
    return { page };
  }
}
