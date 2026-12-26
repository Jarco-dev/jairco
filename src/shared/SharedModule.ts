import { ContainerModule } from "inversify";
import type { CronSchedule } from "@/shared/application/interfaces/CronSchedule.ts";
import type { DatabaseTransactionManager } from "@/shared/application/interfaces/DatabaseTransactionManager.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import type { HttpEndpoint } from "@/shared/application/interfaces/HttpEndpoint.ts";
import type { IdGenerator } from "@/shared/application/interfaces/IdGenerator.ts";
import type { KeyValueStore } from "@/shared/application/interfaces/KeyValueStore.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Metrics } from "@/shared/application/interfaces/Metrics.ts";
import type { MetricsExporter } from "@/shared/application/interfaces/MetricsExporter.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { DatabaseQueryDuration } from "@/shared/application/metrics/DatabaseMetrics.ts";
import { LogMessages } from "@/shared/application/metrics/LogMetrics.ts";
import { RedisOperationDuration } from "@/shared/application/metrics/RedisMetrics.ts";
import { StateLookups } from "@/shared/application/metrics/StateMetrics.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { env } from "@/shared/infrastructure/config/env.ts";
import { NodeCronSchedule } from "@/shared/infrastructure/cron/NodeCronSchedule.ts";
import { NodeDateProvider } from "@/shared/infrastructure/date/NodeDateProvider.ts";
import { HttpServer } from "@/shared/infrastructure/http/HttpServer.ts";
import { Cuid2IdGenerator } from "@/shared/infrastructure/ids/Cuid2IdGenerator.ts";
import { ConsoleLogger } from "@/shared/infrastructure/logging/ConsoleLogger.ts";
import { PrometheusMetrics } from "@/shared/infrastructure/metrics/PrometheusMetrics.ts";
import { PrometheusMetricsExporter } from "@/shared/infrastructure/metrics/PrometheusMetricsExporter.ts";
import { RedisUpGauge } from "@/shared/infrastructure/metrics/RedisUpGauge.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import { PrismaTransactionContext } from "@/shared/infrastructure/persistence/prisma/PrismaTransactionContext.ts";
import { PrismaTransactionManager } from "@/shared/infrastructure/persistence/prisma/PrismaTransactionManager.ts";
import { RedisKeyValueStore } from "@/shared/infrastructure/persistence/redis/RedisKeyValueStore.ts";
import { RedisService } from "@/shared/infrastructure/persistence/redis/RedisService.ts";
import { CatalogTranslator } from "@/shared/infrastructure/translation/CatalogTranslator.ts";
import { MetricsEndpoint } from "@/shared/presenter/http/endpoints/MetricsEndpoint.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const SharedModule = new ContainerModule(({ bind }) => {
  // Persistence
  bind(PrismaService).toSelf();
  bind(PrismaTransactionContext).toSelf();
  bind<DatabaseTransactionManager>(SharedDiTypes.DatabaseTransactionManager).to(
    PrismaTransactionManager,
  );
  bind(RedisService).toSelf();
  bind<KeyValueStore>(SharedDiTypes.KeyValueStore).to(RedisKeyValueStore);

  // Http
  bind(HttpServer).toSelf();
  bind<HttpEndpoint>(SharedDiTypes.HttpEndpoint).to(MetricsEndpoint);

  // Metrics
  bind(PrometheusMetrics).toSelf();
  bind<Metrics>(SharedDiTypes.Metrics).toService(PrometheusMetrics);
  bind<MetricsExporter>(SharedDiTypes.MetricsExporter).to(
    PrometheusMetricsExporter,
  );
  for (const definition of [
    DatabaseQueryDuration,
    LogMessages,
    RedisOperationDuration,
    StateLookups,
  ])
    bind(SharedDiTypes.Metric).toConstantValue(definition);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(RedisUpGauge);

  // Utils
  bind<CronSchedule>(SharedDiTypes.CronSchedule).to(NodeCronSchedule);
  bind<DateProvider>(SharedDiTypes.DateProvider).to(NodeDateProvider);
  bind<IdGenerator>(SharedDiTypes.IdGenerator).to(Cuid2IdGenerator);
  bind<Logger>(SharedDiTypes.Logger).to(ConsoleLogger);
  bind(SharedDiTypes.envConfig).toConstantValue(env);
  bind<Translator>(SharedDiTypes.Translator).to(CatalogTranslator);
  bind(StateService).toSelf();
});
