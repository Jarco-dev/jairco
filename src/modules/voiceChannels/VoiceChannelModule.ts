import { ContainerModule } from "inversify";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import type { VoiceChannelSettingsRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelSettingsRepository.ts";
import {
  VoiceChannelsCreated,
  VoiceJoinRequestAnswers,
  VoiceJoinRequests,
} from "@/modules/voiceChannels/application/metrics/VoiceChannelMetrics.ts";
import { VoiceChannelsGauge } from "@/modules/voiceChannels/application/metrics/VoiceChannelsGauge.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import { ClaimVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/ClaimVoiceChannelUseCase.ts";
import { CreateVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/CreateVoiceChannelUseCase.ts";
import { DeleteVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/DeleteVoiceChannelUseCase.ts";
import { GetOwnedVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetOwnedVoiceChannelUseCase.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { GetVoiceChannelsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelsUseCase.ts";
import { GetVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelUseCase.ts";
import { RestoreVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/RestoreVoiceChannelUseCase.ts";
import { RevokeVoiceAccessUseCase } from "@/modules/voiceChannels/application/usecases/RevokeVoiceAccessUseCase.ts";
import { SetVoiceDashboardMessageUseCase } from "@/modules/voiceChannels/application/usecases/SetVoiceDashboardMessageUseCase.ts";
import { SetVoiceOwnerPresenceUseCase } from "@/modules/voiceChannels/application/usecases/SetVoiceOwnerPresenceUseCase.ts";
import { TransferVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/TransferVoiceChannelUseCase.ts";
import { UpdateVoiceAccessUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceAccessUseCase.ts";
import { UpdateVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceChannelSettingsUseCase.ts";
import { UpdateVoiceRestrictionsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceRestrictionsUseCase.ts";
import { PrismaVoiceChannelRepository } from "@/modules/voiceChannels/infrastructure/repositories/PrismaVoiceChannelRepository.ts";
import { PrismaVoiceChannelSettingsRepository } from "@/modules/voiceChannels/infrastructure/repositories/PrismaVoiceChannelSettingsRepository.ts";
import { BanVoiceContextMenu } from "@/modules/voiceChannels/presenter/discord/commands/BanVoiceContextMenu.ts";
import { KickVoiceContextMenu } from "@/modules/voiceChannels/presenter/discord/commands/KickVoiceContextMenu.ts";
import { OpenVoiceDashboardCommand } from "@/modules/voiceChannels/presenter/discord/commands/OpenVoiceDashboardCommand.ts";
import { OpenVoiceHelpCommand } from "@/modules/voiceChannels/presenter/discord/commands/OpenVoiceHelpCommand.ts";
import { OpenVoiceLogsCommand } from "@/modules/voiceChannels/presenter/discord/commands/OpenVoiceLogsCommand.ts";
import { RequestVoiceCommand } from "@/modules/voiceChannels/presenter/discord/commands/RequestVoiceCommand.ts";
import { ClaimVoiceButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/ClaimVoiceButton.ts";
import { LimitVoiceButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/LimitVoiceButton.ts";
import { OpenVoicePeopleButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/OpenVoicePeopleButton.ts";
import { OpenVoiceTransferButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/OpenVoiceTransferButton.ts";
import { RenameVoiceButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/RenameVoiceButton.ts";
import { RenameVoiceModal } from "@/modules/voiceChannels/presenter/discord/components/dashboard/RenameVoiceModal.ts";
import { ToggleVoiceHideButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/ToggleVoiceHideButton.ts";
import { ToggleVoiceLockButton } from "@/modules/voiceChannels/presenter/discord/components/dashboard/ToggleVoiceLockButton.ts";
import { CustomVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/CustomVoiceLimitButton.ts";
import { DecreaseVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/DecreaseVoiceLimitButton.ts";
import { IncreaseVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/IncreaseVoiceLimitButton.ts";
import { LimitVoiceModal } from "@/modules/voiceChannels/presenter/discord/components/limit/LimitVoiceModal.ts";
import { SaveVoiceLimitButton } from "@/modules/voiceChannels/presenter/discord/components/limit/SaveVoiceLimitButton.ts";
import { VoiceLogNextPageButton } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogNextPageButton.ts";
import { VoiceLogPageSelectButton } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogPageSelectButton.ts";
import { VoiceLogPageSelectModal } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogPageSelectModal.ts";
import { VoiceLogPreviousPageButton } from "@/modules/voiceChannels/presenter/discord/components/logs/VoiceLogPreviousPageButton.ts";
import { KickVoiceSelect } from "@/modules/voiceChannels/presenter/discord/components/people/KickVoiceSelect.ts";
import { TransferVoiceSelect } from "@/modules/voiceChannels/presenter/discord/components/people/TransferVoiceSelect.ts";
import { VoiceAdminsSelect } from "@/modules/voiceChannels/presenter/discord/components/people/VoiceAdminsSelect.ts";
import { VoiceBansSelect } from "@/modules/voiceChannels/presenter/discord/components/people/VoiceBansSelect.ts";
import { VoiceWhitelistSelect } from "@/modules/voiceChannels/presenter/discord/components/people/VoiceWhitelistSelect.ts";
import { AcceptVoiceRequestButton } from "@/modules/voiceChannels/presenter/discord/components/request/AcceptVoiceRequestButton.ts";
import { BanVoiceRequestButton } from "@/modules/voiceChannels/presenter/discord/components/request/BanVoiceRequestButton.ts";
import { DenyVoiceRequestButton } from "@/modules/voiceChannels/presenter/discord/components/request/DenyVoiceRequestButton.ts";
import { RequestVoiceSelect } from "@/modules/voiceChannels/presenter/discord/components/request/RequestVoiceSelect.ts";
import { VoiceChannelDeleteEvent } from "@/modules/voiceChannels/presenter/discord/events/VoiceChannelDeleteEvent.ts";
import { VoiceChannelReadyEvent } from "@/modules/voiceChannels/presenter/discord/events/VoiceChannelReadyEvent.ts";
import { VoiceChannelStateUpdateEvent } from "@/modules/voiceChannels/presenter/discord/events/VoiceChannelStateUpdateEvent.ts";
import type { VoiceChannelSync } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import type { VoiceJoinRequester } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceJoinRequester.ts";
import { VoiceAccessChanger } from "@/modules/voiceChannels/presenter/discord/services/VoiceAccessChanger.ts";
import { VoiceChannelLifecycle } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLifecycle.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceChannelSyncService } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelSyncService.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceDashboardService } from "@/modules/voiceChannels/presenter/discord/services/VoiceDashboardService.ts";
import { VoiceJoinRequesterService } from "@/modules/voiceChannels/presenter/discord/services/VoiceJoinRequesterService.ts";
import { VoiceLimitPanelService } from "@/modules/voiceChannels/presenter/discord/services/VoiceLimitPanelService.ts";
import { VoiceLogPanelService } from "@/modules/voiceChannels/presenter/discord/services/VoiceLogPanelService.ts";
import { VoiceModerator } from "@/modules/voiceChannels/presenter/discord/services/VoiceModerator.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import { VoiceRenameLimiter } from "@/modules/voiceChannels/presenter/discord/services/VoiceRenameLimiter.ts";
import { VoiceRequestFeedback } from "@/modules/voiceChannels/presenter/discord/services/VoiceRequestFeedback.ts";
import type { VoiceLimitPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type { VoiceLogPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLogPanelState.ts";
import { VoiceChannelDiTypes } from "@/modules/voiceChannels/VoiceChannelDiTypes.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";
export const VoiceChannelModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<VoiceChannelSettingsRepository>(
    VoiceChannelDiTypes.VoiceChannelSettingsRepository,
  ).to(PrismaVoiceChannelSettingsRepository);
  bind<VoiceChannelRepository>(VoiceChannelDiTypes.VoiceChannelRepository).to(
    PrismaVoiceChannelRepository,
  );

  // Services
  bind<VoiceChannelSync>(VoiceChannelDiTypes.VoiceChannelSync).to(
    VoiceChannelSyncService,
  );
  bind<VoiceDashboard>(VoiceChannelDiTypes.VoiceDashboard).to(
    VoiceDashboardService,
  );
  bind<VoiceJoinRequester>(VoiceChannelDiTypes.VoiceJoinRequester).to(
    VoiceJoinRequesterService,
  );
  bind<Panel<VoiceLimitPanelData>>(VoiceChannelDiTypes.VoiceLimitPanel).to(
    VoiceLimitPanelService,
  );
  bind<Panel<VoiceLogPanelData>>(VoiceChannelDiTypes.VoiceLogPanel).to(
    VoiceLogPanelService,
  );
  bind(VoiceChannelEditor).toSelf();
  bind(VoiceContextResolver).toSelf();
  bind(VoiceChannelLifecycle).toSelf();
  bind(VoiceChannelLogger).toSelf();
  bind(VoiceModerator).toSelf();
  bind(VoiceAccessChanger).toSelf();
  bind(VoiceRenameLimiter).toSelf();
  bind(VoiceNotifier).toSelf();
  bind(VoiceRequestFeedback).toSelf();

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(VoiceChannelsCreated);
  bind(SharedDiTypes.Metric).toConstantValue(VoiceJoinRequestAnswers);
  bind(SharedDiTypes.Metric).toConstantValue(VoiceJoinRequests);
  bind<GaugeSource>(SharedDiTypes.GaugeSource).to(VoiceChannelsGauge);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "voiceChannels",
        context.get<VoiceChannelSettingsRepository>(
          VoiceChannelDiTypes.VoiceChannelSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(ClaimVoiceChannelUseCase).toSelf();
  bind(CreateVoiceChannelUseCase).toSelf();
  bind(DeleteVoiceChannelUseCase).toSelf();
  bind(GetOwnedVoiceChannelUseCase).toSelf();
  bind(GetVoiceChannelSettingsUseCase).toSelf();
  bind(GetVoiceChannelUseCase).toSelf();
  bind(GetVoiceChannelsUseCase).toSelf();
  bind(RestoreVoiceChannelUseCase).toSelf();
  bind(RevokeVoiceAccessUseCase).toSelf();
  bind(SetVoiceDashboardMessageUseCase).toSelf();
  bind(SetVoiceOwnerPresenceUseCase).toSelf();
  bind(TransferVoiceChannelUseCase).toSelf();
  bind(UpdateVoiceAccessUseCase).toSelf();
  bind(UpdateVoiceChannelSettingsUseCase).toSelf();
  bind(UpdateVoiceRestrictionsUseCase).toSelf();

  // Commands
  bind(DiscordDiTypes.Command).to(OpenVoiceDashboardCommand);
  bind(DiscordDiTypes.Command).to(RequestVoiceCommand);
  bind(DiscordDiTypes.Command).to(OpenVoiceLogsCommand);
  bind(DiscordDiTypes.Command).to(OpenVoiceHelpCommand);

  // Context menus
  bind(DiscordDiTypes.ContextMenu).to(KickVoiceContextMenu);
  bind(DiscordDiTypes.ContextMenu).to(BanVoiceContextMenu);

  // Events
  bind(DiscordDiTypes.Event).to(VoiceChannelReadyEvent);
  bind(DiscordDiTypes.Event).to(VoiceChannelStateUpdateEvent);
  bind(DiscordDiTypes.Event).to(VoiceChannelDeleteEvent);

  // Components
  bind(ClaimVoiceButton).toSelf();
  bind(DiscordDiTypes.Component).toService(ClaimVoiceButton);
  bind(LimitVoiceButton).toSelf();
  bind(DiscordDiTypes.Component).toService(LimitVoiceButton);
  bind(LimitVoiceModal).toSelf();
  bind(DiscordDiTypes.Component).toService(LimitVoiceModal);
  bind(CustomVoiceLimitButton).toSelf();
  bind(DiscordDiTypes.Component).toService(CustomVoiceLimitButton);
  bind(DecreaseVoiceLimitButton).toSelf();
  bind(DiscordDiTypes.Component).toService(DecreaseVoiceLimitButton);
  bind(IncreaseVoiceLimitButton).toSelf();
  bind(DiscordDiTypes.Component).toService(IncreaseVoiceLimitButton);
  bind(SaveVoiceLimitButton).toSelf();
  bind(DiscordDiTypes.Component).toService(SaveVoiceLimitButton);
  bind(OpenVoicePeopleButton).toSelf();
  bind(DiscordDiTypes.Component).toService(OpenVoicePeopleButton);
  bind(OpenVoiceTransferButton).toSelf();
  bind(DiscordDiTypes.Component).toService(OpenVoiceTransferButton);
  bind(RenameVoiceButton).toSelf();
  bind(DiscordDiTypes.Component).toService(RenameVoiceButton);
  bind(RenameVoiceModal).toSelf();
  bind(DiscordDiTypes.Component).toService(RenameVoiceModal);
  bind(ToggleVoiceHideButton).toSelf();
  bind(DiscordDiTypes.Component).toService(ToggleVoiceHideButton);
  bind(ToggleVoiceLockButton).toSelf();
  bind(DiscordDiTypes.Component).toService(ToggleVoiceLockButton);
  bind(KickVoiceSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(KickVoiceSelect);
  bind(TransferVoiceSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(TransferVoiceSelect);
  bind(VoiceAdminsSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceAdminsSelect);
  bind(VoiceBansSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceBansSelect);
  bind(VoiceWhitelistSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceWhitelistSelect);
  bind(VoiceLogPreviousPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceLogPreviousPageButton);
  bind(VoiceLogNextPageButton).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceLogNextPageButton);
  bind(VoiceLogPageSelectButton).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceLogPageSelectButton);
  bind(VoiceLogPageSelectModal).toSelf();
  bind(DiscordDiTypes.Component).toService(VoiceLogPageSelectModal);
  bind(AcceptVoiceRequestButton).toSelf();
  bind(DiscordDiTypes.Component).toService(AcceptVoiceRequestButton);
  bind(DenyVoiceRequestButton).toSelf();
  bind(DiscordDiTypes.Component).toService(DenyVoiceRequestButton);
  bind(BanVoiceRequestButton).toSelf();
  bind(DiscordDiTypes.Component).toService(BanVoiceRequestButton);
  bind(RequestVoiceSelect).toSelf();
  bind(DiscordDiTypes.Component).toService(RequestVoiceSelect);
});
