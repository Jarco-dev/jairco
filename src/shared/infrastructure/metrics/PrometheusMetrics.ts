import { injectable, multiInject, optional } from "inversify";
import {
  Counter,
  collectDefaultMetrics,
  Gauge,
  Histogram,
  Registry,
} from "prom-client";
import type {
  CounterDefinition,
  GaugeDefinition,
  HistogramDefinition,
  MetricLabels,
  Metrics,
  NoLabels,
} from "@/shared/application/interfaces/Metrics.ts";
import type { MetricsExport } from "@/shared/application/interfaces/MetricsExporter.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

type LabelOptions = Record<string, "any" | readonly string[]>;

export interface GaugeSample {
  definition: GaugeDefinition<NoLabels>;
  labels: MetricLabels;
  value: number;
}

@injectable()
export class PrometheusMetrics implements Metrics {
  private readonly registry = new Registry();
  private readonly counters = new Map<string, Counter>();
  private readonly histograms = new Map<string, Histogram>();
  private readonly gaugeNames = new Set<string>();

  constructor(
    @multiInject(SharedDiTypes.Metric)
    @optional()
    definitions: (
      | CounterDefinition<NoLabels>
      | HistogramDefinition<NoLabels>
    )[] = [],
  ) {
    collectDefaultMetrics({ register: this.registry, prefix: "jairco_" });

    for (const definition of definitions) {
      const { name } = definition;
      const labels: LabelOptions = definition.labels;
      const options = {
        name,
        help: definition.help,
        labelNames: Object.keys(labels),
        registers: [this.registry],
      };
      if (definition.type === "histogram") {
        const buckets = [...definition.buckets];
        this.histograms.set(name, new Histogram({ ...options, buckets }));
        continue;
      }

      this.counters.set(name, new Counter(options));
      if (!Object.values(labels).includes("any")) this.prepare(definition, {});
    }
  }

  increment<TLabels extends MetricLabels>(
    { name }: CounterDefinition<TLabels>,
    labels: TLabels,
    value: number = 1,
  ): void {
    this.find(this.counters, name).inc(labels, value);
  }

  observe<TLabels extends MetricLabels>(
    { name }: HistogramDefinition<TLabels>,
    labels: TLabels,
    seconds: number,
  ): void {
    this.find(this.histograms, name).observe(labels, seconds);
  }

  startTimer<TLabels extends MetricLabels>({
    name,
  }: HistogramDefinition<TLabels>): (labels: TLabels) => void {
    return this.find(this.histograms, name).startTimer();
  }

  prepare<TLabels extends MetricLabels>(
    definition: CounterDefinition<TLabels>,
    given: Partial<TLabels>,
  ): void {
    const { name } = definition;
    const options: LabelOptions = { ...definition.labels };
    let series: MetricLabels[] = [{}];
    for (const [label, known] of Object.entries(options)) {
      const value = given[label];
      const values = value === undefined ? known : [value];
      if (values === "any")
        throw new Error(`[Metrics] "${name}" needs a value for "${label}"`);
      series = series.flatMap((labels) =>
        values.map((value) => ({ ...labels, [label]: value })),
      );
    }

    const counter = this.find(this.counters, name);
    for (const labels of series) counter.inc(labels, 0);
  }

  /** Replaces all gauges, so the ones without a value disappear. */
  setGauges(samples: GaugeSample[]): void {
    for (const name of this.gaugeNames) this.registry.removeSingleMetric(name);
    this.gaugeNames.clear();

    const gauges = new Map<string, Gauge>();
    for (const { definition, labels, value } of samples) {
      const { name, help } = definition;
      const gauge =
        gauges.get(name) ??
        new Gauge({
          name,
          help,
          labelNames: Object.keys(definition.labels),
          registers: [this.registry],
        });
      gauge.set(labels, value);
      gauges.set(name, gauge);
      this.gaugeNames.add(name);
    }
  }

  async render(): Promise<MetricsExport> {
    return {
      contentType: this.registry.contentType,
      content: await this.registry.metrics(),
    };
  }

  private find<T>(metrics: Map<string, T>, name: string): T {
    const metric = metrics.get(name);
    if (!metric) {
      throw new Error(
        `[Metrics] "${name}" isn't registered. Bind it to SharedDiTypes.Metric`,
      );
    }
    return metric;
  }
}
