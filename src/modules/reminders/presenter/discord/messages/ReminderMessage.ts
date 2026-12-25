import { roleMention } from "discord.js";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";

export class ReminderMessage {
  constructor(private readonly reminder: Reminder) {}

  /** Only the chosen role can be pinged, whatever the message contains. */
  build(): { content: string; allowedMentions: { roles: string[] } } {
    const { message, roleDiscordId } = this.reminder;
    return {
      content: roleDiscordId
        ? `${message}\n${roleMention(roleDiscordId)}`
        : message,
      allowedMentions: { roles: roleDiscordId ? [roleDiscordId] : [] },
    };
  }
}
