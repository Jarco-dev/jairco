import { ContainerModule } from "inversify";
import type { CountingBlacklistRepository } from "@/modules/counting/application/interfaces/CountingBlacklistRepository.ts";
import type { CountingGameRepository } from "@/modules/counting/application/interfaces/CountingGameRepository.ts";
import type { CountingSettingsRepository } from "@/modules/counting/application/interfaces/CountingSettingsRepository.ts";
import type { CountingStatsRepository } from "@/modules/counting/application/interfaces/CountingStatsRepository.ts";
import {
  CountingBlacklistAdditions,
  CountingSubmissions,
} from "@/modules/counting/application/metrics/CountingMetrics.ts";
import { CurrentCountGauge } from "@/modules/counting/application/metrics/CurrentCountGauge.ts";
import { AddToCountingBlacklistUseCase } from "@/modules/counting/application/usecases/AddToCountingBlacklistUseCase.ts";
import { GetCountingBlacklistEntryUseCase } from "@/modules/counting/application/usecases/GetCountingBlacklistEntryUseCase.ts";
import { GetCountingBlacklistUseCase } from "@/modules/counting/application/usecases/GetCountingBlacklistUseCase.ts";
import { GetCountingLeaderboardUseCase } from "@/modules/counting/application/usecases/GetCountingLeaderboardUseCase.ts";
import { GetCountingSettingsUseCase } from "@/modules/counting/application/usecases/GetCountingSettingsUseCase.ts";
import { GetCountingStatisticsUseCase } from "@/modules/counting/application/usecases/GetCountingStatisticsUseCase.ts";
import { GetCountingUserStatsUseCase } from "@/modules/counting/application/usecases/GetCountingUserStatsUseCase.ts";
import { PunishChangedCountUseCase } from "@/modules/counting/application/usecases/PunishChangedCountUseCase.ts";
import { RemoveFromCountingBlacklistUseCase } from "@/modules/counting/application/usecases/RemoveFromCountingBlacklistUseCase.ts";
import { SubmitCountUseCase } from "@/modules/counting/application/usecases/SubmitCountUseCase.ts";
import { UpdateCountingSettingsUseCase } from "@/modules/counting/application/usecases/UpdateCountingSettingsUseCase.ts";
import { CountingDiTypes } from "@/modules/counting/CountingDiTypes.ts";
import { PrismaCountingBlacklistRepository } from "@/modules/counting/infrastructure/repositories/PrismaCountingBlacklistRepository.ts";
import { PrismaCountingGameRepository } from "@/modules/counting/infrastructure/repositories/PrismaCountingGameRepository.ts";
import { PrismaCountingSettingsRepository } from "@/modules/counting/infrastructure/repositories/PrismaCountingSettingsRepository.ts";
import { PrismaCountingStatsRepository } from "@/modules/counting/infrastructure/repositories/PrismaCountingStatsRepository.ts";
import { OpenCountingCommand } from "@/modules/counting/presenter/discord/commands/OpenCountingCommand.ts";
import { CountingNextPageButton } from "@/modules/counting/presenter/discord/components/CountingNextPageButton.ts";
import { CountingPageSelectButton } from "@/modules/counting/presenter/discord/components/CountingPageSelectButton.ts";
import { CountingPageSelectModal } from "@/modules/counting/presenter/discord/components/CountingPageSelectModal.ts";
import { CountingPreviousPageButton } from "@/modules/counting/presenter/discord/components/CountingPreviousPageButton.ts";
import { CountingUserSelect } from "@/modules/counting/presenter/discord/components/CountingUserSelect.ts";
import { CountingViewSelect } from "@/modules/counting/presenter/discord/components/CountingViewSelect.ts";
import { CountingMessageCreateEvent } from "@/modules/counting/presenter/discord/events/CountingMessageCreateEvent.ts";
import { CountingMessageDeleteEvent } from "@/modules/counting/presenter/discord/events/CountingMessageDeleteEvent.ts";
import { CountingMessageUpdateEvent } from "@/modules/counting/presenter/discord/events/CountingMessageUpdateEvent.ts";
import { CountingReactionAddEvent } from "@/modules/counting/presenter/discord/events/CountingReactionAddEvent.ts";
import { ChangedCountAnnouncer } from "@/modules/counting/presenter/discord/services/ChangedCountAnnouncer.ts";
import { CountingPanelService } from "@/modules/counting/presenter/discord/services/CountingPanelService.ts";
import type { CountingPanelData } from "@/modules/counting/presenter/discord/states/CountingPanelState.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { recordResult } from "@/shared/application/metrics/recordResult.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const CountingModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<CountingSettingsRepository>(
    CountingDiTypes.CountingSettingsRepository,
  ).to(PrismaCountingSettingsRepository);
  bind<CountingStatsRepository>(CountingDiTypes.CountingStatsRepository).to(
    PrismaCountingStatsRepository,
  );
  bind<CountingGameRepository>(CountingDiTypes.CountingGameRepository).to(
    PrismaCountingGameRepository,
  );
  bind<CountingBlacklistRepository>(
    CountingDiTypes.CountingBlacklistRepository,
  ).to(PrismaCountingBlacklistRepository);

  // Services
  bind(ChangedCountAnnouncer).toSelf();
  bind<Panel<CountingPanelData>>(CountingDiTypes.CountingPanel).to(
    CountingPanelService,
  );

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(CountingBlacklistAdditions);
  bind(SharedDiTypes.Metric).toConstantValue(CountingSubmissions);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(CurrentCountGauge);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "counting",
        context.get<CountingSettingsRepository>(
          CountingDiTypes.CountingSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(GetCountingSettingsUseCase).toSelf();
  bind(UpdateCountingSettingsUseCase).toSelf();
  bind(GetCountingStatisticsUseCase).toSelf();
  bind(GetCountingUserStatsUseCase).toSelf();
  bind(GetCountingLeaderboardUseCase).toSelf();
  bind(GetCountingBlacklistUseCase).toSelf();
  bind(GetCountingBlacklistEntryUseCase).toSelf();
  bind(RemoveFromCountingBlacklistUseCase).toSelf();
  bind(AddToCountingBlacklistUseCase)
    .toSelf()
    .onActivation(
      recordResult((_, metrics) =>
        metrics.increment(CountingBlacklistAdditions, {}),
      ),
    );
  bind(SubmitCountUseCase)
    .toSelf()
    .onActivation(
      recordResult((result, metrics) => {
        if (result.type !== "ignored")
          metrics.increment(CountingSubmissions, { outcome: result.type });
      }),
    );
  bind(PunishChangedCountUseCase).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(CountingMessageCreateEvent);
  bind(DiscordDiTypes.Event).to(CountingMessageDeleteEvent);
  bind(DiscordDiTypes.Event).to(CountingMessageUpdateEvent);
  bind(DiscordDiTypes.Event).to(CountingReactionAddEvent);

  // Commands
  bind(DiscordDiTypes.Command).to(OpenCountingCommand);

  // Components
  bind(CountingNextPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CountingNextPageButton);
  bind(CountingPageSelectButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CountingPageSelectButton);
  bind(CountingPageSelectModal).toSelf();
  bind(DiscordDiTypes.Component).toService(CountingPageSelectModal);
  bind(CountingPreviousPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CountingPreviousPageButton);
  bind(CountingUserSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(CountingUserSelect);
  bind(CountingViewSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(CountingViewSelect);
});
