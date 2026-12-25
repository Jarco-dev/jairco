import { ContainerModule } from "inversify";
import type { WelcomeSettingsRepository } from "@/modules/welcome/application/interfaces/WelcomeSettingsRepository.ts";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import { UpdateWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/UpdateWelcomeSettingsUseCase.ts";
import { PrismaWelcomeSettingsRepository } from "@/modules/welcome/infrastructure/repositories/PrismaWelcomeSettingsRepository.ts";
import { WelcomeMemberAddEvent } from "@/modules/welcome/presenter/discord/events/WelcomeMemberAddEvent.ts";
import { WelcomeDiTypes } from "@/modules/welcome/WelcomeDiTypes.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";

export const WelcomeModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<WelcomeSettingsRepository>(WelcomeDiTypes.WelcomeSettingsRepository).to(
    PrismaWelcomeSettingsRepository,
  );

  // Use cases
  bind(GetWelcomeSettingsUseCase).toSelf();
  bind(UpdateWelcomeSettingsUseCase).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(WelcomeMemberAddEvent);
});
