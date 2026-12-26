import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { ReminderRepository } from "@/modules/reminders/application/interfaces/ReminderRepository.ts";
import { Reminders } from "@/modules/reminders/application/metrics/ReminderMetrics.ts";
import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class RemindersGauge implements GaugeSource {
  readonly definition = Reminders;
  constructor(
    @inject(DiTypes.reminders.ReminderRepository)
    private reminders: ReminderRepository,
  ) {}

  async collect(): Promise<ResultType<GaugeValue, AppError>> {
    const count = await this.reminders.countAll();
    if (count.isErr()) return errRes(count.error);
    return okRes({ labels: {}, value: count.value });
  }
}
