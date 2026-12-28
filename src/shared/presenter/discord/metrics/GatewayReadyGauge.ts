import type { Client } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { GatewayReady } from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";

@injectable()
export class GatewayReadyGauge implements GaugeSource {
  readonly definition = GatewayReady;
  constructor(@inject(DiTypes.discord.Client) private client: Client) {}

  collect(): ResultType<GaugeValue, AppError> {
    return okRes({ labels: {}, value: this.client.isReady() ? 1 : 0 });
  }
}
