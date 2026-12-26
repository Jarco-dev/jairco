import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface ReminderRepository {
  save(reminder: Reminder): Promise<ResultType<Reminder, AppError>>;
  findAllByGuild(
    guildDiscordId: string,
  ): Promise<ResultType<Reminder[], AppError>>;
  findById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<Reminder | null, AppError>>;
  deleteById(
    guildDiscordId: string,
    id: number,
  ): Promise<ResultType<void, AppError>>;
  /** Only in servers where reminders are enabled. */
  findAllDue(now: Date): Promise<ResultType<Reminder[], AppError>>;
  /** Moves the reminder to its next run, returns false when another run already did. */
  claim(
    reminder: Reminder,
    nextRunAt: Date,
  ): Promise<ResultType<boolean, AppError>>;
  countAll(): Promise<ResultType<number, AppError>>;
}
