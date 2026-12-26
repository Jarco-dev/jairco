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
import { GatewayPing } from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";

@injectable()
export class GatewayPingGauge implements GaugeSource {
  readonly definition = GatewayPing;
  constructor(@inject(DiTypes.discord.Client) private client: Client) {}

  collect(): ResultType<GaugeValue | null, AppError> {
    const { ping } = this.client.ws;
    // It's -1 until the first heartbeat
    return okRes(ping < 0 ? null : { labels: {}, value: ping / 1000 });
  }
}
