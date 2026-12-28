import { inject, injectable } from "inversify";
import type { KeyValueStore } from "@/shared/application/interfaces/KeyValueStore.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import {
  type RedisOperation,
  RedisOperationDuration,
} from "@/shared/application/metrics/RedisMetrics.ts";
import { RedisService } from "@/shared/infrastructure/persistence/redis/RedisService.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

@injectable()
export class RedisKeyValueStore implements KeyValueStore {
  constructor(
    @inject(RedisService) private redis: RedisService,
    @inject(SharedDiTypes.Logger) private logger: Logger,
    @inject(SharedDiTypes.Metrics) private metrics: Metrics,
  ) {}

  async get(key: string): Promise<ResultType<string | null, AppError>> {
    try {
      return okRes(await this.time("get", () => this.redis.client.get(key)));
    } catch (error) {
      this.logger.error("Failed to get key", { error, key });
      return errRes(AppError.internal("Failed to get key"));
    }
  }

  async set(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<ResultType<void, AppError>> {
    try {
      await this.time("set", () =>
        this.redis.client.set(key, value, "EX", ttlSeconds),
      );
      return okRes(undefined);
    } catch (error) {
      this.logger.error("Failed to set key", { error, key });
      return errRes(AppError.internal("Failed to set key"));
    }
  }

  async replace(
    key: string,
    value: string,
    ttlSeconds: number,
  ): Promise<ResultType<boolean, AppError>> {
    try {
      const res = await this.time("replace", () =>
        this.redis.client.set(key, value, "EX", ttlSeconds, "XX"),
      );
      return okRes(res === "OK");
    } catch (error) {
      this.logger.error("Failed to replace key", { error, key });
      return errRes(AppError.internal("Failed to replace key"));
    }
  }

  async delete(key: string): Promise<ResultType<boolean, AppError>> {
    try {
      return okRes(
        (await this.time("delete", () => this.redis.client.del(key))) > 0,
      );
    } catch (error) {
      this.logger.error("Failed to delete key", { error, key });
      return errRes(AppError.internal("Failed to delete key"));
    }
  }

  private async time<T>(
    operation: RedisOperation,
    run: () => Promise<T>,
  ): Promise<T> {
    const stopTimer = this.metrics.startTimer(RedisOperationDuration);
    try {
      const value = await run();
      stopTimer({ operation, outcome: "succeeded" });
      return value;
    } catch (error) {
      stopTimer({ operation, outcome: "failed" });
      throw error;
    }
  }
}
