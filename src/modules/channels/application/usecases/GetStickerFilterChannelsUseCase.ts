import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetStickerFilterChannelsInput } from "@/modules/channels/application/dtos/StickerFilterDto.ts";
import type { ChannelRepository } from "@/modules/channels/application/interfaces/ChannelRepository.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetStickerFilterChannelsUseCase
  implements UseCase<GetStickerFilterChannelsInput, string[]>
{
  constructor(
    @inject(DiTypes.channels.ChannelRepository)
    private channels: ChannelRepository,
  ) {}

  async execute(
    input: GetStickerFilterChannelsInput,
  ): Promise<ResultType<string[], AppError>> {
    const channels = await this.channels.findAllWithStickerFilter(
      input.guildId,
    );
    if (channels.isErr()) return errRes(channels.error);
    return okRes(channels.value.map((channel) => channel.discordId));
  }
}
