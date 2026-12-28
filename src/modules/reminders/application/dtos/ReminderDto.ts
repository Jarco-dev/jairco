import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";

export interface GetRemindersInput {
  guildId: string;
}

export interface GetReminderInput {
  guildId: string;
  reminderId: number;
}

export interface SaveReminderInput {
  guildId: string;
  /** Null creates a new reminder. */
  reminderId: number | null;
  channelId: string;
  roleId: string | null;
  message: string;
  cronExpression: string;
}

export type SaveReminderOutput =
  | { type: "saved"; reminder: Reminder }
  | { type: "invalidSchedule" | "limitReached" };
