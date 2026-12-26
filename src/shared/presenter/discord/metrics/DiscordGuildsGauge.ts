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
import { DiscordGuilds } from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";

@injectable()
export class DiscordGuildsGauge implements GaugeSource {
  readonly definition = DiscordGuilds;
  constructor(@inject(DiTypes.discord.Client) private client: Client) {}

  collect(): ResultType<GaugeValue | null, AppError> {
    if (!this.client.isReady()) return okRes(null);
    return okRes({ labels: {}, value: this.client.guilds.cache.size });
  }
}
