import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { MaybePromise } from "@/shared/kernel/types/MaybePromise.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { Handler } from "@/shared/presenter/discord/interfaces/handlers/Handler.ts";

export abstract class TaskHandler extends Handler {
  abstract readonly name: string;
  abstract readonly cronExpression: string;

  abstract handle(): MaybePromise<ResultType<void, AppError>>;
}
