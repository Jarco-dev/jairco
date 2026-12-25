import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GetOwnedVoiceChannelInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import type { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class GetOwnedVoiceChannelUseCase
  implements UseCase<GetOwnedVoiceChannelInput, PersonalVoiceChannel | null>
{
  constructor(
    @inject(DiTypes.voiceChannels.VoiceChannelRepository)
    private channels: VoiceChannelRepository,
  ) {}

  execute(
    input: GetOwnedVoiceChannelInput,
  ): Promise<ResultType<PersonalVoiceChannel | null, AppError>> {
    return this.channels.findByOwner(input.guildId, input.ownerId);
  }
}
