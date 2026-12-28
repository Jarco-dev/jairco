import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { WordSnakeGameRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeGameRepository.ts";
import { WordSnakeCurrentStreak } from "@/modules/wordSnake/application/metrics/WordSnakeMetrics.ts";
import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class CurrentStreakGauge implements GaugeSource {
  readonly definition = WordSnakeCurrentStreak;
  constructor(
    @inject(DiTypes.wordSnake.WordSnakeGameRepository)
    private games: WordSnakeGameRepository,
  ) {}

  async collect(): Promise<ResultType<GaugeValue, AppError>> {
    const highest = await this.games.findLongestCurrentLength();
    if (highest.isErr()) return errRes(highest.error);
    return okRes({ labels: {}, value: highest.value });
  }
}
