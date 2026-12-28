import {
  type AnySelectMenuInteraction,
  StringSelectMenuBuilder,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { ReminderSchedule } from "@/modules/reminders/domain/values/ReminderSchedule.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class ReminderSelect extends SelectMenuHandler<StringSelectMenuBuilder> {
  static readonly NAME = "reminderSelect";
  readonly name = ReminderSelect.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    reminders: Reminder[] = [],
  ): StringSelectMenuBuilder {
    return new StringSelectMenuBuilder()
      .setCustomId(CustomId.encode(ReminderSelect.NAME, stateId).encoded)
      .setPlaceholder(t.get("messages.remindersSettings.view"))
      .addOptions(
        reminders.map((reminder) => ({
          label: reminder.message.replace(/\s+/g, " ").slice(0, 100),
          description: ReminderSelect.getScheduleLabel(
            t,
            reminder.cronExpression,
          ),
          value: `${reminder.id}`,
        })),
      );
  }

  static getScheduleLabel(t: LocaleTranslator, cronExpression: string): string {
    const preset = ReminderSchedule.findPreset(cronExpression);
    return preset
      ? t.get(`messages.remindersSettings.presets.${preset}`)
      : cronExpression;
  }

  getBuilder(t: LocaleTranslator, stateId?: string): StringSelectMenuBuilder {
    return ReminderSelect.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageReminders;
  }

  async handle(
    i: AnySelectMenuInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, { selectedId: Number(i.values[0]) });
  }
}
