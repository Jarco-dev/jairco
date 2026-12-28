import { inject, injectable } from "inversify";
import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import { RedisUp } from "@/shared/application/metrics/RedisMetrics.ts";
import { RedisService } from "@/shared/infrastructure/persistence/redis/RedisService.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class RedisUpGauge implements GaugeSource {
  readonly definition = RedisUp;
  constructor(@inject(RedisService) private redis: RedisService) {}

  collect(): ResultType<GaugeValue, AppError> {
    const isReady = this.redis.client.status === "ready";
    return okRes({ labels: {}, value: isReady ? 1 : 0 });
  }
}
