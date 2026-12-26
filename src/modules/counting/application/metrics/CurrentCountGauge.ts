import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { CountingGameRepository } from "@/modules/counting/application/interfaces/CountingGameRepository.ts";
import { CountingCurrentCount } from "@/modules/counting/application/metrics/CountingMetrics.ts";
import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class CurrentCountGauge implements GaugeSource {
  readonly definition = CountingCurrentCount;
  constructor(
    @inject(DiTypes.counting.CountingGameRepository)
    private games: CountingGameRepository,
  ) {}

  async collect(): Promise<ResultType<GaugeValue, AppError>> {
    const highest = await this.games.findHighestCurrentCount();
    if (highest.isErr()) return errRes(highest.error);
    return okRes({ labels: {}, value: highest.value });
  }
}
