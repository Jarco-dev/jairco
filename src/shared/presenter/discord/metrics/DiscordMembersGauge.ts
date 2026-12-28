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
import { DiscordMembers } from "@/shared/presenter/discord/metrics/DiscordMetrics.ts";

@injectable()
export class DiscordMembersGauge implements GaugeSource {
  readonly definition = DiscordMembers;
  constructor(@inject(DiTypes.discord.Client) private client: Client) {}

  collect(): ResultType<GaugeValue | null, AppError> {
    if (!this.client.isReady()) return okRes(null);
    const value = this.client.guilds.cache.reduce(
      (total, guild) => total + guild.memberCount,
      0,
    );
    return okRes({ labels: {}, value });
  }
}
