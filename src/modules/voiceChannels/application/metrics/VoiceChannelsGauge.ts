import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import { VoiceChannels } from "@/modules/voiceChannels/application/metrics/VoiceChannelMetrics.ts";
import type {
  GaugeSource,
  GaugeValue,
} from "@/shared/application/interfaces/GaugeSource.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";

@injectable()
export class VoiceChannelsGauge implements GaugeSource {
  readonly definition = VoiceChannels;
  constructor(
    @inject(DiTypes.voiceChannels.VoiceChannelRepository)
    private channels: VoiceChannelRepository,
  ) {}

  async collect(): Promise<ResultType<GaugeValue, AppError>> {
    const count = await this.channels.countAll();
    if (count.isErr()) return errRes(count.error);
    return okRes({ labels: {}, value: count.value });
  }
}
