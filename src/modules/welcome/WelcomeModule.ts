import { ContainerModule } from "inversify";
import type { WelcomeSettingsRepository } from "@/modules/welcome/application/interfaces/WelcomeSettingsRepository.ts";
import { WelcomeMessages } from "@/modules/welcome/application/metrics/WelcomeMetrics.ts";
import { GetWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/GetWelcomeSettingsUseCase.ts";
import { UpdateWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/UpdateWelcomeSettingsUseCase.ts";
import { PrismaWelcomeSettingsRepository } from "@/modules/welcome/infrastructure/repositories/PrismaWelcomeSettingsRepository.ts";
import { WelcomeMemberAddEvent } from "@/modules/welcome/presenter/discord/events/WelcomeMemberAddEvent.ts";
import { WelcomeDiTypes } from "@/modules/welcome/WelcomeDiTypes.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const WelcomeModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<WelcomeSettingsRepository>(WelcomeDiTypes.WelcomeSettingsRepository).to(
    PrismaWelcomeSettingsRepository,
  );

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(WelcomeMessages);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "welcome",
        context.get<WelcomeSettingsRepository>(
          WelcomeDiTypes.WelcomeSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(GetWelcomeSettingsUseCase).toSelf();
  bind(UpdateWelcomeSettingsUseCase).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(WelcomeMemberAddEvent);
});
