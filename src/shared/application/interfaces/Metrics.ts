export type MetricLabels = Record<string, string>;
export type NoLabels = Record<never, string>;

/** Lists every value of a label, or "any" when they aren't known in advance. */
type LabelValues<TLabels extends MetricLabels> = {
  [K in keyof TLabels]: string extends TLabels[K]
    ? "any"
    : readonly TLabels[K][];
};

interface BaseMetricDefinition<TLabels extends MetricLabels> {
  name: string;
  help: string;
  /** Never use IDs of servers, channels or users: every value is stored separately. */
  labels: LabelValues<TLabels>;
}

export interface CounterDefinition<TLabels extends MetricLabels>
  extends BaseMetricDefinition<TLabels> {
  type: "counter";
}

export interface HistogramDefinition<TLabels extends MetricLabels>
  extends BaseMetricDefinition<TLabels> {
  type: "histogram";
  /** Upper bounds in seconds. */
  buckets: readonly number[];
}

export interface GaugeDefinition<TLabels extends MetricLabels>
  extends BaseMetricDefinition<TLabels> {
  type: "gauge";
}

export interface Metrics {
  increment<TLabels extends MetricLabels>(
    counter: CounterDefinition<TLabels>,
    labels: NoInfer<TLabels>,
    value?: number,
  ): void;
  observe<TLabels extends MetricLabels>(
    histogram: HistogramDefinition<TLabels>,
    labels: NoInfer<TLabels>,
    seconds: number,
  ): void;
  /** Returns a function that records the time since the start. */
  startTimer<TLabels extends MetricLabels>(
    histogram: HistogramDefinition<TLabels>,
  ): (labels: TLabels) => void;
  /**
   * Starts a counter at 0 for every value of the labels that aren't given, so
   * its first increase is visible too. Happens by itself without "any" labels.
   */
  prepare<TLabels extends MetricLabels>(
    counter: CounterDefinition<TLabels>,
    labels: Partial<NoInfer<TLabels>>,
  ): void;
}

export const defineCounter = <TLabels extends MetricLabels = NoLabels>(
  definition: Omit<CounterDefinition<TLabels>, "type">,
): CounterDefinition<TLabels> => ({ ...definition, type: "counter" });

export const defineHistogram = <TLabels extends MetricLabels = NoLabels>(
  definition: Omit<HistogramDefinition<TLabels>, "type">,
): HistogramDefinition<TLabels> => ({ ...definition, type: "histogram" });

export const defineGauge = <TLabels extends MetricLabels = NoLabels>(
  definition: Omit<GaugeDefinition<TLabels>, "type">,
): GaugeDefinition<TLabels> => ({ ...definition, type: "gauge" });
