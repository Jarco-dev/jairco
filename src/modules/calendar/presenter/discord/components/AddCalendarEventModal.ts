import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { AddCalendarEventUseCase } from "@/modules/calendar/application/usecases/AddCalendarEventUseCase.ts";
import { CALENDAR_EVENT_RULES } from "@/modules/calendar/domain/rules/CalendarEventRules.ts";
import { CalendarDate } from "@/modules/calendar/domain/values/CalendarDate.ts";
import type { CalendarPanelData } from "@/modules/calendar/presenter/discord/states/CalendarPanelState.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";

@injectable()
export class AddCalendarEventModal extends ModalHandler {
  static readonly NAME = "addCalendarEventModal";
  readonly name = AddCalendarEventModal.NAME;

  constructor(
    @inject(DiTypes.calendar.CalendarPanel)
    private panel: Panel<CalendarPanelData>,
    @inject(AddCalendarEventUseCase) private addEvent: AddCalendarEventUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(CustomId.encode(AddCalendarEventModal.NAME, stateId).encoded)
      .setTitle(t.get("messages.calendar.add"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.calendar.modal.date"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("date")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(CALENDAR_EVENT_RULES.MAX_DATE_LENGTH)
              .setRequired(true),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.calendar.modal.description"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("description")
              .setStyle(TextInputStyle.Paragraph)
              .setMaxLength(CALENDAR_EVENT_RULES.MAX_DESCRIPTION_LENGTH)
              .setRequired(true),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.calendar.modal.organisers"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("organisers")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(CALENDAR_EVENT_RULES.MAX_ORGANISERS_LENGTH)
              .setRequired(true),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.calendar.modal.endDate"))
          .setDescription(t.get("messages.calendar.modal.endDateDescription"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("endDate")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(10)
              .setRequired(false),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return AddCalendarEventModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.AddToCalendar;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const endDateInput = i.fields.getTextInputValue("endDate").trim();
    let endDate: CalendarDate | null = null;
    if (endDateInput) {
      const parsed = CalendarDate.parse(endDateInput);
      if (parsed.isErr()) {
        const t = this.translator.forLocale(resolveLocale(i));
        await replyStatus(
          i,
          t,
          StatusMessageType.Error,
          "messages.calendar.invalidEndDate",
        );
        return okRes(undefined);
      }
      endDate = parsed.value;
    }

    const added = await this.addEvent.execute({
      guildId: i.guildId,
      date: i.fields.getTextInputValue("date"),
      description: i.fields.getTextInputValue("description"),
      organisers: i.fields.getTextInputValue("organisers"),
      endDate,
    });
    if (added.isErr()) return errRes(added.error);
    return this.panel.update(i, stateId);
  }
}
