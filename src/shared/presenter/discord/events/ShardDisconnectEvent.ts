import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
import { GatewayEvents } from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";

@injectable()
export class ShardDisconnectEvent extends EventHandler<"shardDisconnect"> {
  readonly event = "shardDisconnect" as const;
  constructor(@inject(DiTypes.shared.Metrics) private metrics: Metrics) {
    super();
  }

  handle(): ResultType<void, AppError> {
    this.metrics.increment(GatewayEvents, { event: "disconnect" });
    return okRes(undefined);
  }
}
