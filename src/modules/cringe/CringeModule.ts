import { ContainerModule } from "inversify";
import type { CringeRepository } from "@/modules/cringe/application/interfaces/CringeRepository.ts";
import type { CringeSettingsRepository } from "@/modules/cringe/application/interfaces/CringeSettingsRepository.ts";
import { CringeAttempts } from "@/modules/cringe/application/metrics/CringeMetrics.ts";
import { AddCringeUseCase } from "@/modules/cringe/application/usecases/AddCringeUseCase.ts";
import { DeleteCringeUseCase } from "@/modules/cringe/application/usecases/DeleteCringeUseCase.ts";
import { GetCringeLeaderboardUseCase } from "@/modules/cringe/application/usecases/GetCringeLeaderboardUseCase.ts";
import { GetCringeSettingsUseCase } from "@/modules/cringe/application/usecases/GetCringeSettingsUseCase.ts";
import { GetCringeStatisticsUseCase } from "@/modules/cringe/application/usecases/GetCringeStatisticsUseCase.ts";
import { GetCringeUseCase } from "@/modules/cringe/application/usecases/GetCringeUseCase.ts";
import { GetUserCringesUseCase } from "@/modules/cringe/application/usecases/GetUserCringesUseCase.ts";
import { ResetUserCringesUseCase } from "@/modules/cringe/application/usecases/ResetUserCringesUseCase.ts";
import { UpdateCringeSettingsUseCase } from "@/modules/cringe/application/usecases/UpdateCringeSettingsUseCase.ts";
import { CringeDiTypes } from "@/modules/cringe/CringeDiTypes.ts";
import { PrismaCringeRepository } from "@/modules/cringe/infrastructure/repositories/PrismaCringeRepository.ts";
import { PrismaCringeSettingsRepository } from "@/modules/cringe/infrastructure/repositories/PrismaCringeSettingsRepository.ts";
import { AddCringeCommand } from "@/modules/cringe/presenter/discord/commands/AddCringeCommand.ts";
import { AddCringeContextMenu } from "@/modules/cringe/presenter/discord/commands/AddCringeContextMenu.ts";
import { OpenCringeCommand } from "@/modules/cringe/presenter/discord/commands/OpenCringeCommand.ts";
import { CringeDirectionButton } from "@/modules/cringe/presenter/discord/components/CringeDirectionButton.ts";
import { CringeEntrySelect } from "@/modules/cringe/presenter/discord/components/CringeEntrySelect.ts";
import { CringeNextPageButton } from "@/modules/cringe/presenter/discord/components/CringeNextPageButton.ts";
import { CringePageSelectButton } from "@/modules/cringe/presenter/discord/components/CringePageSelectButton.ts";
import { CringePageSelectModal } from "@/modules/cringe/presenter/discord/components/CringePageSelectModal.ts";
import { CringePreviousPageButton } from "@/modules/cringe/presenter/discord/components/CringePreviousPageButton.ts";
import { CringeUserSelect } from "@/modules/cringe/presenter/discord/components/CringeUserSelect.ts";
import { CringeViewSelect } from "@/modules/cringe/presenter/discord/components/CringeViewSelect.ts";
import { CringeCancelButton } from "@/modules/cringe/presenter/discord/components/delete/CringeCancelButton.ts";
import { CringeConfirmButton } from "@/modules/cringe/presenter/discord/components/delete/CringeConfirmButton.ts";
import { CringeDeleteButton } from "@/modules/cringe/presenter/discord/components/delete/CringeDeleteButton.ts";
import { CringeResetButton } from "@/modules/cringe/presenter/discord/components/delete/CringeResetButton.ts";
import { CringeAllTimePeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringeAllTimePeriodButton.ts";
import { CringeMonthPeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringeMonthPeriodButton.ts";
import { CringeYearPeriodButton } from "@/modules/cringe/presenter/discord/components/period/CringeYearPeriodButton.ts";
import { CringeAdder } from "@/modules/cringe/presenter/discord/services/CringeAdder.ts";
import { CringePanelService } from "@/modules/cringe/presenter/discord/services/CringePanelService.ts";
import type { CringePanelData } from "@/modules/cringe/presenter/discord/states/CringePanelState.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { recordResult } from "@/shared/application/metrics/recordResult.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const CringeModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<CringeSettingsRepository>(CringeDiTypes.CringeSettingsRepository).to(
    PrismaCringeSettingsRepository,
  );
  bind<CringeRepository>(CringeDiTypes.CringeRepository).to(
    PrismaCringeRepository,
  );

  // Services
  bind(CringeAdder).toSelf();
  bind<Panel<CringePanelData>>(CringeDiTypes.CringePanel).to(
    CringePanelService,
  );

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(CringeAttempts);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "cringe",
        context.get<CringeSettingsRepository>(
          CringeDiTypes.CringeSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(GetCringeSettingsUseCase).toSelf();
  bind(UpdateCringeSettingsUseCase).toSelf();
  bind(GetCringeUseCase).toSelf();
  bind(DeleteCringeUseCase).toSelf();
  bind(GetUserCringesUseCase).toSelf();
  bind(ResetUserCringesUseCase).toSelf();
  bind(GetCringeStatisticsUseCase).toSelf();
  bind(GetCringeLeaderboardUseCase).toSelf();
  bind(AddCringeUseCase)
    .toSelf()
    .onActivation(
      recordResult((result, metrics) =>
        metrics.increment(CringeAttempts, { outcome: result.type }),
      ),
    );

  // Commands
  bind(DiscordDiTypes.Command).to(AddCringeCommand);
  bind(DiscordDiTypes.Command).to(OpenCringeCommand);

  // Context menus
  bind(DiscordDiTypes.ContextMenu).to(AddCringeContextMenu);

  // Components
  bind(CringeMonthPeriodButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeMonthPeriodButton);
  bind(CringeYearPeriodButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeYearPeriodButton);
  bind(CringeAllTimePeriodButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeAllTimePeriodButton);
  bind(CringeCancelButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeCancelButton);
  bind(CringeConfirmButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeConfirmButton);
  bind(CringeDeleteButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeDeleteButton);
  bind(CringeDirectionButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeDirectionButton);
  bind(CringeEntrySelect).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeEntrySelect);
  bind(CringeNextPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeNextPageButton);
  bind(CringePageSelectButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringePageSelectButton);
  bind(CringePageSelectModal).toSelf();
  bind(DiscordDiTypes.Component).toService(CringePageSelectModal);
  bind(CringePreviousPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringePreviousPageButton);
  bind(CringeResetButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeResetButton);
  bind(CringeUserSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeUserSelect);
  bind(CringeViewSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(CringeViewSelect);
});
