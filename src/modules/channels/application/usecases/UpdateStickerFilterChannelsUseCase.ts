import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateStickerFilterChannelsInput } from "@/modules/channels/application/dtos/StickerFilterDto.ts";
import type { ChannelRepository } from "@/modules/channels/application/interfaces/ChannelRepository.ts";
import { Channel } from "@/modules/channels/domain/entities/Channel.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateStickerFilterChannelsUseCase
  implements UseCase<UpdateStickerFilterChannelsInput, void>
{
  constructor(
    @inject(DiTypes.channels.ChannelRepository)
    private channels: ChannelRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: UpdateStickerFilterChannelsInput,
  ): Promise<ResultType<void, AppError>> {
    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);

    const channels: Channel[] = [];
    for (const [discordIds, stickerFilter] of [
      [input.enableIds, true],
      [input.disableIds, false],
    ] as const) {
      for (const discordId of discordIds) {
        const channel = Channel.create({
          guildId: guildId.value,
          discordId,
          stickerFilter,
          createdAt: now,
          updatedAt: now,
        });
        if (channel.isErr()) return errRes(channel.error);
        channels.push(channel.value);
      }
    }
    return this.channels.saveAll(channels);
  }
}
