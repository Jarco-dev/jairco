import { ContainerModule } from "inversify";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { GuildSettingsRepository } from "@/modules/guilds/application/interfaces/GuildSettingsRepository.ts";
import { GuildTranslator } from "@/modules/guilds/application/services/GuildTranslator.ts";
import { GetGuildSettingsUseCase } from "@/modules/guilds/application/usecases/GetGuildSettingsUseCase.ts";
import { UpdateGuildSettingsUseCase } from "@/modules/guilds/application/usecases/UpdateGuildSettingsUseCase.ts";
import { GuildDiTypes } from "@/modules/guilds/GuildDiTypes.ts";
import { PrismaGuildRepository } from "@/modules/guilds/infrastructure/repositories/PrismaGuildRepository.ts";
import { PrismaGuildSettingsRepository } from "@/modules/guilds/infrastructure/repositories/PrismaGuildSettingsRepository.ts";

export const GuildModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<GuildRepository>(GuildDiTypes.GuildRepository).to(PrismaGuildRepository);
  bind<GuildSettingsRepository>(GuildDiTypes.GuildSettingsRepository).to(
    PrismaGuildSettingsRepository,
  );

  // Services
  bind(GuildTranslator).toSelf();

  // Use cases
  bind(GetGuildSettingsUseCase).toSelf();
  bind(UpdateGuildSettingsUseCase).toSelf();
});
