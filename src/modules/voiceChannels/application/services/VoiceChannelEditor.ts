import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { KeyedQueue } from "@/shared/kernel/lib/KeyedQueue.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
/** Changes stored voice channels, one change at a time for each channel. */
@injectable()
export class VoiceChannelEditor {
  private readonly queue = new KeyedQueue();

  constructor(
    @inject(DiTypes.voiceChannels.VoiceChannelRepository)
    private channels: VoiceChannelRepository,
  ) {}

  /** Nothing is saved when the change returns an error. */
  edit<T>(
    channelId: string,
    change: (channel: PersonalVoiceChannel) => ResultType<T, AppError>,
  ): Promise<ResultType<T, AppError>> {
    return this.queue.run(channelId, async () => {
      const channel = await this.channels.findByDiscordId(channelId);
      if (channel.isErr()) return errRes(channel.error);
      if (!channel.value)
        return errRes(AppError.notFound("Voice channel no longer exists"));

      const result = change(channel.value);
      if (result.isErr()) return result;
      const saved = await this.channels.save(channel.value);
      if (saved.isErr()) return errRes(saved.error);
      return result;
    });
  }

  delete(channelId: string): Promise<ResultType<void, AppError>> {
    return this.queue.run(channelId, () =>
      this.channels.deleteByDiscordId(channelId),
    );
  }
}
