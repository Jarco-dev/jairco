import { ContainerModule } from "inversify";
import type { WordChecker } from "@/modules/wordSnake/application/interfaces/WordChecker.ts";
import type { WordSnakeGameRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeGameRepository.ts";
import type { WordSnakeSettingsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeSettingsRepository.ts";
import type { WordSnakeStatsRepository } from "@/modules/wordSnake/application/interfaces/WordSnakeStatsRepository.ts";
import { CurrentStreakGauge } from "@/modules/wordSnake/application/metrics/CurrentStreakGauge.ts";
import {
  WordCheckDuration,
  WordSnakeSubmissions,
} from "@/modules/wordSnake/application/metrics/WordSnakeMetrics.ts";
import { GetCurrentWordUseCase } from "@/modules/wordSnake/application/usecases/GetCurrentWordUseCase.ts";
import { GetWordSnakeLeaderboardUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeLeaderboardUseCase.ts";
import { GetWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeSettingsUseCase.ts";
import { GetWordSnakeStatisticsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeStatisticsUseCase.ts";
import { GetWordSnakeUserStatsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeUserStatsUseCase.ts";
import { SubmitWordUseCase } from "@/modules/wordSnake/application/usecases/SubmitWordUseCase.ts";
import { UpdateWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/UpdateWordSnakeSettingsUseCase.ts";
import { PrismaWordSnakeGameRepository } from "@/modules/wordSnake/infrastructure/repositories/PrismaWordSnakeGameRepository.ts";
import { PrismaWordSnakeSettingsRepository } from "@/modules/wordSnake/infrastructure/repositories/PrismaWordSnakeSettingsRepository.ts";
import { PrismaWordSnakeStatsRepository } from "@/modules/wordSnake/infrastructure/repositories/PrismaWordSnakeStatsRepository.ts";
import { WoordenlijstWordChecker } from "@/modules/wordSnake/infrastructure/services/WoordenlijstWordChecker.ts";
import { OpenWordSnakeCommand } from "@/modules/wordSnake/presenter/discord/commands/OpenWordSnakeCommand.ts";
import { WordSnakeNextPageButton } from "@/modules/wordSnake/presenter/discord/components/WordSnakeNextPageButton.ts";
import { WordSnakePageSelectButton } from "@/modules/wordSnake/presenter/discord/components/WordSnakePageSelectButton.ts";
import { WordSnakePageSelectModal } from "@/modules/wordSnake/presenter/discord/components/WordSnakePageSelectModal.ts";
import { WordSnakePreviousPageButton } from "@/modules/wordSnake/presenter/discord/components/WordSnakePreviousPageButton.ts";
import { WordSnakeUserSelect } from "@/modules/wordSnake/presenter/discord/components/WordSnakeUserSelect.ts";
import { WordSnakeViewSelect } from "@/modules/wordSnake/presenter/discord/components/WordSnakeViewSelect.ts";
import { WordSnakeMessageCreateEvent } from "@/modules/wordSnake/presenter/discord/events/WordSnakeMessageCreateEvent.ts";
import { WordSnakeMessageDeleteEvent } from "@/modules/wordSnake/presenter/discord/events/WordSnakeMessageDeleteEvent.ts";
import { WordSnakeMessageUpdateEvent } from "@/modules/wordSnake/presenter/discord/events/WordSnakeMessageUpdateEvent.ts";
import { WordSnakeReactionAddEvent } from "@/modules/wordSnake/presenter/discord/events/WordSnakeReactionAddEvent.ts";
import { ChangedWordAnnouncer } from "@/modules/wordSnake/presenter/discord/services/ChangedWordAnnouncer.ts";
import { WordSnakePanelService } from "@/modules/wordSnake/presenter/discord/services/WordSnakePanelService.ts";
import type { WordSnakePanelData } from "@/modules/wordSnake/presenter/discord/states/WordSnakePanelState.ts";
import { WordSnakeDiTypes } from "@/modules/wordSnake/WordSnakeDiTypes.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { recordResult } from "@/shared/application/metrics/recordResult.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const WordSnakeModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<WordSnakeSettingsRepository>(
    WordSnakeDiTypes.WordSnakeSettingsRepository,
  ).to(PrismaWordSnakeSettingsRepository);
  bind<WordSnakeStatsRepository>(WordSnakeDiTypes.WordSnakeStatsRepository).to(
    PrismaWordSnakeStatsRepository,
  );
  bind<WordSnakeGameRepository>(WordSnakeDiTypes.WordSnakeGameRepository).to(
    PrismaWordSnakeGameRepository,
  );

  // Services
  bind<WordChecker>(WordSnakeDiTypes.WordChecker).to(WoordenlijstWordChecker);
  bind(ChangedWordAnnouncer).toSelf();
  bind<Panel<WordSnakePanelData>>(WordSnakeDiTypes.WordSnakePanel).to(
    WordSnakePanelService,
  );

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(WordCheckDuration);
  bind(SharedDiTypes.Metric).toConstantValue(WordSnakeSubmissions);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(CurrentStreakGauge);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "wordSnake",
        context.get<WordSnakeSettingsRepository>(
          WordSnakeDiTypes.WordSnakeSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(GetWordSnakeSettingsUseCase).toSelf();
  bind(UpdateWordSnakeSettingsUseCase).toSelf();
  bind(GetWordSnakeStatisticsUseCase).toSelf();
  bind(GetWordSnakeUserStatsUseCase).toSelf();
  bind(GetWordSnakeLeaderboardUseCase).toSelf();
  bind(SubmitWordUseCase)
    .toSelf()
    .onActivation(
      recordResult((result, metrics) => {
        if (result.type !== "ignored")
          metrics.increment(WordSnakeSubmissions, { outcome: result.type });
      }),
    );
  bind(GetCurrentWordUseCase).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(WordSnakeMessageCreateEvent);
  bind(DiscordDiTypes.Event).to(WordSnakeMessageDeleteEvent);
  bind(DiscordDiTypes.Event).to(WordSnakeMessageUpdateEvent);
  bind(DiscordDiTypes.Event).to(WordSnakeReactionAddEvent);

  // Commands
  bind(DiscordDiTypes.Command).to(OpenWordSnakeCommand);

  // Components
  bind(WordSnakeNextPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(WordSnakeNextPageButton);
  bind(WordSnakePageSelectButton).toSelf();
  bind(DiscordDiTypes.Component).toService(WordSnakePageSelectButton);
  bind(WordSnakePageSelectModal).toSelf();
  bind(DiscordDiTypes.Component).toService(WordSnakePageSelectModal);
  bind(WordSnakePreviousPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(WordSnakePreviousPageButton);
  bind(WordSnakeUserSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(WordSnakeUserSelect);
  bind(WordSnakeViewSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(WordSnakeViewSelect);
});
