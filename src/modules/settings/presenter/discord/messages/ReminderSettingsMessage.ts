import { channelMention, roleMention } from "discord.js";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import { DeleteReminderButton } from "@/modules/settings/presenter/discord/components/reminders/DeleteReminderButton.ts";
import { EditReminderButton } from "@/modules/settings/presenter/discord/components/reminders/EditReminderButton.ts";
import { ReminderSelect } from "@/modules/settings/presenter/discord/components/reminders/ReminderSelect.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";

export class ReminderSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly reminder: Reminder,
  ) {}

  build(): MessageResponse {
    const { t, stateId, reminder } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `⏰ ${t.get("messages.remindersSettings.title")}`,
      description: t.get("messages.remindersSettings.entry", {
        channel: channelMention(reminder.channelDiscordId),
        role: reminder.roleDiscordId
          ? roleMention(reminder.roleDiscordId)
          : t.get("messages.remindersSettings.noRole"),
        schedule: ReminderSelect.getScheduleLabel(t, reminder.cronExpression),
        nextRun: formatDate(reminder.nextRunAt, "f"),
        message: reminder.message,
      }),
      rows: [
        [
          EditReminderButton.build(t, stateId),
          DeleteReminderButton.build(t, stateId),
        ],
      ],
    }).build();
  }
}
