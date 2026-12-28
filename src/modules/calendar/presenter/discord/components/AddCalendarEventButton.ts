import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { AddCalendarEventModal } from "@/modules/calendar/presenter/discord/components/AddCalendarEventModal.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";

@injectable()
export class AddCalendarEventButton extends ButtonHandler {
  static readonly NAME = "addCalendarEvent";
  readonly name = AddCalendarEventButton.NAME;

  constructor(
    @inject(DiTypes.calendar.CalendarPanel)
    private panel: Panel<CalendarPanelData>,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(AddCalendarEventButton.NAME, stateId).encoded,
      )
      .setLabel(t.get("messages.calendar.add"))
      .setStyle(ButtonStyle.Success);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return AddCalendarEventButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.AddToCalendar;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const t = this.translator.forLocale(resolveLocale(i));
    await i.showModal(AddCalendarEventModal.build(t, stateId));
    return okRes(undefined);
  }
}
