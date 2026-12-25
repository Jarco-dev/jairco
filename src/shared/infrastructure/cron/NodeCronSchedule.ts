import { injectable } from "inversify";
import { createTask } from "node-cron";
import {
  type CronSchedule,
  SCHEDULE_TIMEZONE,
} from "@/shared/application/interfaces/CronSchedule.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class NodeCronSchedule implements CronSchedule {
  getNextRun(expression: string): ResultType<Date, AppError> {
    try {
      const task = createTask(expression, () => {}, {
        timezone: SCHEDULE_TIMEZONE,
      });
      const [nextRun] = task.getNextRuns(1);
      task.destroy();

      if (nextRun) return okRes(nextRun);
    } catch {
      // node-cron throws on invalid expressions
    }
    return errRes(AppError.validation("Invalid cron expression"));
  }
}
