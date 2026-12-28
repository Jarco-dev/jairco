import {
  type AppError,
  AppErrorCodes,
} from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

/** "Rejected" is caused by how the bot is used, "Failed" is a problem in the bot. */
export type Outcome = "Success" | "Rejected" | "Failed";

export const OUTCOMES: readonly Outcome[] = ["Success", "Rejected", "Failed"];

export function getOutcome(result: ResultType<unknown, AppError>): Outcome {
  if (result.isOk()) return "Success";
  return result.error.code === AppErrorCodes.InternalError
    ? "Failed"
    : "Rejected";
}
