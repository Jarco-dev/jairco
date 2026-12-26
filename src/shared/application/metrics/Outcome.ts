import {
  type AppError,
  AppErrorCodes,
} from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

/** "Exception" means that something was thrown instead of returned. */
export type Outcome = `${AppErrorCodes}` | "Success" | "Exception";

export const OUTCOMES: readonly Outcome[] = [
  "Success",
  ...Object.values(AppErrorCodes),
  "Exception",
];

export function getOutcome(result: ResultType<unknown, AppError>): Outcome {
  return result.isErr() ? (result.error.code as AppErrorCodes) : "Success";
}
