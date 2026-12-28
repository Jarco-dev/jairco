import type { MessageActionRowComponentBuilder } from "discord.js";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import type { RemindersSettings } from "@/modules/reminders/domain/entities/RemindersSettings.ts";
import { REMINDER_RULES } from "@/modules/reminders/domain/rules/ReminderRules.ts";
import { AddReminderButton } from "@/modules/settings/presenter/discord/components/reminders/AddReminderButton.ts";
import { ReminderSelect } from "@/modules/settings/presenter/discord/components/reminders/ReminderSelect.ts";
import { ToggleRemindersButton } from "@/modules/settings/presenter/discord/components/reminders/ToggleRemindersButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class RemindersSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: RemindersSettings,
    private readonly reminders: Reminder[],
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { settings, reminders } = this;
    const max = REMINDER_RULES.MAX_PER_GUILD;
    const rows: MessageActionRowComponentBuilder[][] = [
      [
        AddReminderButton.build(t, stateId).setDisabled(
          reminders.length >= max,
        ),
      ],
    ];
    if (reminders.length > 0)
      rows.unshift([ReminderSelect.build(t, stateId, reminders)]);

    return new SettingsPageMessage(t, stateId, {
      title: `⏰ ${t.get("messages.remindersSettings.title")}`,
      description: t.get("messages.remindersSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: true,
        button: ToggleRemindersButton.build(t, stateId, settings.enabled),
      },
      texts: [
        t.get("messages.remindersSettings.count", {
          count: reminders.length,
          max,
        }),
      ],
      rows,
    }).build();
  }
}
