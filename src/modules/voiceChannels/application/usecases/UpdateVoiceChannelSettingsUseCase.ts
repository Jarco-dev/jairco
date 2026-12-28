import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UpdateVoiceChannelSettingsInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelSettingsDto.ts";
import type { VoiceChannelSettingsRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelSettingsRepository.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import type { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class UpdateVoiceChannelSettingsUseCase
  implements UseCase<UpdateVoiceChannelSettingsInput, VoiceChannelSettings>
{
  constructor(
    @inject(DiTypes.voiceChannels.VoiceChannelSettingsRepository)
    private settings: VoiceChannelSettingsRepository,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
  ) {}

  async execute(
    input: UpdateVoiceChannelSettingsInput,
  ): Promise<ResultType<VoiceChannelSettings, AppError>> {
    const current = await this.getSettings.execute({ guildId: input.guildId });
    if (current.isErr()) return errRes(current.error);
    const updated = current.value.update(input.changes);
    if (updated.isErr()) return errRes(updated.error);
    return this.settings.save(updated.value);
  }
}
