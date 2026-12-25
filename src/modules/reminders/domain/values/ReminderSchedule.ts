import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export const REMINDER_PRESETS = {
  daily9: "0 9 * * *",
  daily12: "0 12 * * *",
  daily18: "0 18 * * *",
  weekdays9: "0 9 * * 1-5",
  weekdays12: "0 12 * * 1-5",
  monday9: "0 9 * * 1",
  friday16: "0 16 * * 5",
  monthly9: "0 9 1 * *",
} as const;

export type ReminderPreset = keyof typeof REMINDER_PRESETS;

export class ReminderSchedule {
  private constructor(readonly expression: string) {}

  /** The minute has to be a single number, so a reminder runs at most once an hour. */
  static create(expression: string): ResultType<ReminderSchedule, AppError> {
    const fields = expression.trim().split(/\s+/);
    if (fields.length !== 5 || !/^\d{1,2}$/.test(fields[0])) {
      return errRes(AppError.validation("Invalid reminder schedule"));
    }
    return okRes(new ReminderSchedule(fields.join(" ")));
  }

  static findPreset(expression: string): ReminderPreset | null {
    const presets = Object.keys(REMINDER_PRESETS) as ReminderPreset[];
    return (
      presets.find((preset) => REMINDER_PRESETS[preset] === expression) ?? null
    );
  }
}
