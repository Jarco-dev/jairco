import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import { defineGauge } from "@/shared/application/interfaces/Metrics.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

type Labels = { feature: string };

export const EnabledGuilds = defineGauge<Labels>({
  name: "jairco_feature_enabled_guilds",
  help: "Servers that have a feature enabled",
  labels: { feature: "any" },
});

/** Shared by all features, each binds one with its own settings repository. */
export class EnabledGuildsGauge implements GaugeSource<Labels> {
  readonly definition = EnabledGuilds;
  constructor(
    private feature: string,
    private settings: {
      countEnabled(): Promise<ResultType<number, AppError>>;
    },
  ) {}

  async collect(): Promise<ResultType<GaugeValue<Labels>, AppError>> {
    const count = await this.settings.countEnabled();
    if (count.isErr()) return errRes(count.error);
    return okRes({ labels: { feature: this.feature }, value: count.value });
  }
}
