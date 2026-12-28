import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetReminderUseCase } from "@/modules/reminders/application/usecases/GetReminderUseCase.ts";
import { SaveReminderModal } from "@/modules/settings/presenter/discord/components/reminders/SaveReminderModal.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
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
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";

@injectable()
export class EditReminderButton extends ButtonHandler {
  static readonly NAME = "editReminder";
  readonly name = EditReminderButton.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(GetReminderUseCase) private getReminder: GetReminderUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(EditReminderButton.NAME, stateId).encoded)
      .setLabel(t.get("messages.remindersSettings.edit"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return EditReminderButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageReminders;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);
    const reminder = await this.getReminder.execute({
      guildId: i.guildId,
      reminderId: state.value.data.selectedId ?? 0,
    });
    if (reminder.isErr()) return errRes(reminder.error);
    if (!reminder.value)
      return errRes(AppError.notFound("Reminder no longer exists"));

    const t = this.translator.forLocale(resolveLocale(i));
    await i.showModal(SaveReminderModal.build(t, stateId, reminder.value));
    return okRes(undefined);
  }
}
