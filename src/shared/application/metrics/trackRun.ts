import type {
  CounterDefinition,
  HistogramDefinition,
  MetricLabels,
  Metrics,
} from "@/shared/application/interfaces/Metrics.ts";
import {
  getOutcome,
  type Outcome,
} from "@/shared/application/metrics/Outcome.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { MaybePromise } from "@/shared/kernel/types/MaybePromise.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

/** Records the outcome and duration, and passes on what is returned or thrown. */
export async function trackRun<TLabels extends MetricLabels, TValue>(
  metrics: Metrics,
  definitions: {
    total: CounterDefinition<TLabels & { outcome: Outcome }>;
    duration: HistogramDefinition<TLabels>;
  },
  labels: TLabels,
  run: () => MaybePromise<ResultType<TValue, AppError>>,
): Promise<ResultType<TValue, AppError>> {
  const stopTimer = metrics.startTimer(definitions.duration);
  let outcome: Outcome = "Exception";
  try {
    const result = await run();
    outcome = getOutcome(result);
    return result;
  } finally {
    stopTimer(labels);
    metrics.increment(definitions.total, { ...labels, outcome });
  }
}
