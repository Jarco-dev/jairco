import { inject, injectable, multiInject, optional } from "inversify";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type {
  MetricsExport,
  MetricsExporter,
} from "@/shared/application/interfaces/MetricsExporter.ts";
import {
  type GaugeSample,
  PrometheusMetrics,
} from "@/shared/infrastructure/metrics/PrometheusMetrics.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

/** Stays well below the default scrape timeout of 10 seconds. */
const COLLECT_TIMEOUT_MS = 3_000;

@injectable()
export class PrometheusMetricsExporter implements MetricsExporter {
  constructor(
    @inject(PrometheusMetrics) private metrics: PrometheusMetrics,
    @inject(SharedDiTypes.Logger) private logger: Logger,
    @multiInject(SharedDiTypes.GaugeSource)
    @optional()
    private sources: GaugeSource[] = [],
  ) {}

  async export(): Promise<MetricsExport> {
    const samples = await Promise.all(
      this.sources.map((source) => this.collect(source)),
    );
    this.metrics.setGauges(samples.filter((sample) => sample !== null));
    return this.metrics.render();
  }

  /** Leaves out a source that fails, the other metrics are still useful then. */
  private async collect(source: GaugeSource): Promise<GaugeSample | null> {
    const { definition } = source;
    let timeout: NodeJS.Timeout | undefined;
    try {
      const result = await Promise.race([
        source.collect(),
        new Promise<never>((_, reject) => {
          timeout = setTimeout(
            () => reject(AppError.internal("Collecting took too long")),
            COLLECT_TIMEOUT_MS,
          );
        }),
      ]);
      if (result.isErr()) throw result.error;
      return result.value ? { definition, ...result.value } : null;
    } catch (error) {
      this.logger.warn("[Metrics] Failed to collect gauge", {
        error,
        name: definition.name,
      });
      return null;
    } finally {
      clearTimeout(timeout);
    }
  }
}
