import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import type { Reminder } from "@/modules/reminders/domain/entities/Reminder.ts";
import type { CronSchedule } from "@/shared/application/interfaces/CronSchedule.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class ClaimDueRemindersUseCase implements UseCase<void, Reminder[]> {
  constructor(
    @inject(DiTypes.reminders.ReminderRepository)
    private reminders: ReminderRepository,
    @inject(DiTypes.shared.CronSchedule) private cron: CronSchedule,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
    @inject(DiTypes.shared.Logger) private logger: Logger,
  ) {}

  async execute(): Promise<ResultType<Reminder[], AppError>> {
    const now = this.dates.now();
    const due = await this.reminders.findAllDue(now);
    if (due.isErr()) return errRes(due.error);

    const claimed: Reminder[] = [];
    for (const reminder of due.value) {
      const nextRun = this.cron.getNextRun(reminder.cronExpression);
      if (nextRun.isErr()) {
        this.logger.error(
          "[Reminders] Stored reminder has an invalid schedule",
          { id: reminder.id },
        );
        continue;
      }

      const isClaimed = await this.reminders.claim(reminder, nextRun.value);
      if (isClaimed.isOk() && isClaimed.value && !reminder.isTooLate(now))
        claimed.push(reminder);
    }
    return okRes(claimed);
  }
}
