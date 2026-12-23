import { inject, injectable } from "inversify";
import { Redis } from "ioredis";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { env } from "@/shared/infrastructure/config/env.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

@injectable()
export class RedisService {
  public client: Redis;

  constructor(
    @inject(SharedDiTypes.envConfig) config: typeof env,
    @inject(SharedDiTypes.Logger) logger: Logger,
  ) {
    this.client = new Redis({
      host: config.REDIS_HOST,
      port: config.REDIS_PORT,
      password: config.REDIS_PASSWORD,
      db: config.REDIS_DATABASE,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });
    this.client.on("error", (error) =>
      logger.error("[RedisService] Redis client error", { error }),
    );
  }

  async connect(): Promise<void> {
    await this.client.connect();
  }

  async disconnect(): Promise<void> {
    await this.client.quit();
  }
}
