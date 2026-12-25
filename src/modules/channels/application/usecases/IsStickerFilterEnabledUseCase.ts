import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { IsStickerFilterEnabledInput } from "@/modules/channels/application/dtos/StickerFilterDto.ts";
import type { ChannelRepository } from "@/modules/channels/application/interfaces/ChannelRepository.ts";
import type { StickerFilterSettingsRepository } from "@/modules/channels/application/interfaces/StickerFilterSettingsRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class IsStickerFilterEnabledUseCase
  implements UseCase<IsStickerFilterEnabledInput, boolean>
{
  constructor(
    @inject(DiTypes.channels.ChannelRepository)
    private channels: ChannelRepository,
    @inject(DiTypes.channels.StickerFilterSettingsRepository)
    private settings: StickerFilterSettingsRepository,
  ) {}

  async execute(
    input: IsStickerFilterEnabledInput,
  ): Promise<ResultType<boolean, AppError>> {
    const channel = await this.channels.findByDiscordId(input.channelId);
    if (channel.isErr()) return errRes(channel.error);
    if (!channel.value?.stickerFilter) return okRes(false);
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    return okRes(settings.value?.enabled ?? false);
  }
}
