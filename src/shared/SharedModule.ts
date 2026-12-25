import { ContainerModule } from "inversify";
import type { CronSchedule } from "@/shared/application/interfaces/CronSchedule.ts";
import type { DatabaseTransactionManager } from "@/shared/application/interfaces/DatabaseTransactionManager.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { IdGenerator } from "@/shared/application/interfaces/IdGenerator.ts";
import type { KeyValueStore } from "@/shared/application/interfaces/KeyValueStore.ts";
import type { Logger } from "@/shared/application/interfaces/Logger.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import { env } from "@/shared/infrastructure/config/env.ts";
import { NodeCronSchedule } from "@/shared/infrastructure/cron/NodeCronSchedule.ts";
import { NodeDateProvider } from "@/shared/infrastructure/date/NodeDateProvider.ts";
import { Cuid2IdGenerator } from "@/shared/infrastructure/ids/Cuid2IdGenerator.ts";
import { ConsoleLogger } from "@/shared/infrastructure/logging/ConsoleLogger.ts";
import { PrismaService } from "@/shared/infrastructure/persistence/prisma/PrismaService.ts";
import { PrismaTransactionContext } from "@/shared/infrastructure/persistence/prisma/PrismaTransactionContext.ts";
import { PrismaTransactionManager } from "@/shared/infrastructure/persistence/prisma/PrismaTransactionManager.ts";
import { RedisKeyValueStore } from "@/shared/infrastructure/persistence/redis/RedisKeyValueStore.ts";
import { RedisService } from "@/shared/infrastructure/persistence/redis/RedisService.ts";
import { CatalogTranslator } from "@/shared/infrastructure/translation/CatalogTranslator.ts";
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

  // Utils
  bind<CronSchedule>(SharedDiTypes.CronSchedule).to(NodeCronSchedule);
  bind<DateProvider>(SharedDiTypes.DateProvider).to(NodeDateProvider);
  bind<IdGenerator>(SharedDiTypes.IdGenerator).to(Cuid2IdGenerator);
  bind<Logger>(SharedDiTypes.Logger).to(ConsoleLogger);
  bind(SharedDiTypes.envConfig).toConstantValue(env);
  bind<Translator>(SharedDiTypes.Translator).to(CatalogTranslator);
  bind(StateService).toSelf();
});
