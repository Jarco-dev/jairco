import type {
  GaugeDefinition,
  MetricLabels,
  NoLabels,
} from "@/shared/application/interfaces/Metrics.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { MaybePromise } from "@/shared/kernel/types/MaybePromise.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

export interface GaugeValue<TLabels extends MetricLabels = NoLabels> {
  labels: TLabels;
  value: number;
}

/** Reads a current value every time the metrics are exported. */
export interface GaugeSource<TLabels extends MetricLabels = NoLabels> {
  readonly definition: GaugeDefinition<TLabels>;
  /** Returns null when there is no value right now. */
  collect(): MaybePromise<ResultType<GaugeValue<TLabels> | null, AppError>>;
}
