import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export const SCHEDULE_TIMEZONE = "Europe/Amsterdam";

export interface CronSchedule {
  /** Returns a validation error when the expression is invalid or never runs. */
  getNextRun(expression: string): ResultType<Date, AppError>;
}
