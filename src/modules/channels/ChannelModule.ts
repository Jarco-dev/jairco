import { ContainerModule } from "inversify";
import type { ChannelRepository } from "@/modules/channels/application/interfaces/ChannelRepository.ts";
import type { StickerFilterSettingsRepository } from "@/modules/channels/application/interfaces/StickerFilterSettingsRepository.ts";
import { StickerFilterDeletions } from "@/modules/channels/application/metrics/ChannelMetrics.ts";
import { GetStickerFilterChannelsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterChannelsUseCase.ts";
import { GetStickerFilterSettingsUseCase } from "@/modules/channels/application/usecases/GetStickerFilterSettingsUseCase.ts";
import { IsStickerFilterEnabledUseCase } from "@/modules/channels/application/usecases/IsStickerFilterEnabledUseCase.ts";
import { UpdateStickerFilterChannelsUseCase } from "@/modules/channels/application/usecases/UpdateStickerFilterChannelsUseCase.ts";
import { UpdateStickerFilterSettingsUseCase } from "@/modules/channels/application/usecases/UpdateStickerFilterSettingsUseCase.ts";
import { ChannelDiTypes } from "@/modules/channels/ChannelDiTypes.ts";
import { PrismaChannelRepository } from "@/modules/channels/infrastructure/repositories/PrismaChannelRepository.ts";
import { PrismaStickerFilterSettingsRepository } from "@/modules/channels/infrastructure/repositories/PrismaStickerFilterSettingsRepository.ts";
import { StickerFilterMessageCreateEvent } from "@/modules/channels/presenter/discord/events/StickerFilterMessageCreateEvent.ts";
import type { GaugeSource } from "@/shared/application/interfaces/GaugeSource.ts";
import { EnabledGuildsGauge } from "@/shared/application/metrics/EnabledGuildsGauge.ts";
import { DiscordDiTypes } from "@/shared/presenter/discord/DiscordDiTypes.ts";
import { SharedDiTypes } from "@/shared/SharedDiTypes.ts";

export const ChannelModule = new ContainerModule(({ bind }) => {
  // Repositories
  bind<ChannelRepository>(ChannelDiTypes.ChannelRepository).to(
    PrismaChannelRepository,
  );
  bind<StickerFilterSettingsRepository>(
    ChannelDiTypes.StickerFilterSettingsRepository,
  ).to(PrismaStickerFilterSettingsRepository);

  // Metrics
  bind(SharedDiTypes.Metric).toConstantValue(StickerFilterDeletions);
  bind<GaugeSource<{ feature: string }>>(
    SharedDiTypes.GaugeSource,
  ).toDynamicValue(
    (context) =>
      new EnabledGuildsGauge(
        "stickerFilter",
        context.get<StickerFilterSettingsRepository>(
          ChannelDiTypes.StickerFilterSettingsRepository,
        ),
      ),
  );

  // Use cases
  bind(GetStickerFilterChannelsUseCase).toSelf();
  bind(IsStickerFilterEnabledUseCase).toSelf();
  bind(UpdateStickerFilterChannelsUseCase).toSelf();
  bind(GetStickerFilterSettingsUseCase).toSelf();
  bind(UpdateStickerFilterSettingsUseCase).toSelf();

  // Events
  bind(DiscordDiTypes.Event).to(StickerFilterMessageCreateEvent);
});
