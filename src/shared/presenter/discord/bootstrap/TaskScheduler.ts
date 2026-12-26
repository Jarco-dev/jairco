import { inject, injectable, multiInject, optional } from "inversify";
import { schedule } from "node-cron";
import { DiTypes } from "@/di/DiTypes.ts";
import { SCHEDULE_TIMEZONE } from "@/shared/application/interfaces/CronSchedule.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import { trackRun } from "@/shared/application/metrics/trackRun.ts";
import type { TaskHandler } from "@/shared/presenter/discord/interfaces/handlers/TaskHandler.ts";
import { TaskMetrics } from "@/shared/presenter/discord/metrics/HandlerMetrics.ts";

@injectable()
export class TaskScheduler {
  constructor(
    @inject(DiTypes.shared.Logger) private logger: Logger,
    @inject(DiTypes.shared.Metrics) private metrics: Metrics,
    @multiInject(DiTypes.discord.Task)
    @optional()
    private tasks: TaskHandler[] = [],
  ) {}

  start(): void {
    const enabled = this.tasks.filter((task) => task.getEnabled());
    for (const task of enabled) {
      this.metrics.prepare(TaskMetrics.total, { task: task.name });
      schedule(task.cronExpression, () => this.runTask(task), {
        name: task.name,
        noOverlap: true,
        timezone: SCHEDULE_TIMEZONE,
      });
    }
    this.logger.info(`[TaskScheduler] Started ${enabled.length} task(s)`);
  }

  async runTask(task: TaskHandler): Promise<void> {
    try {
      this.logger.verbose(`[TaskScheduler] Running "${task.name}" task`);
      const result = await trackRun(
        this.metrics,
        TaskMetrics,
        { task: task.name },
        () => task.handle(),
      );
      if (result.isErr()) {
        this.logger.error("[TaskScheduler] Task returned an error", {
          error: result.error,
          task: task.name,
        });
      }
    } catch (error) {
      this.logger.error("[TaskScheduler] Task threw an error", {
        error,
        task: task.name,
      });
    }
  }
}
