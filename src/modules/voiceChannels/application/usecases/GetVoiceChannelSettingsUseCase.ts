import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { GetVoiceChannelSettingsInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelSettingsDto.ts";
import type { VoiceChannelSettingsRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelSettingsRepository.ts";
import { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

@injectable()
export class GetVoiceChannelSettingsUseCase
  implements UseCase<GetVoiceChannelSettingsInput, VoiceChannelSettings>
{
  constructor(
    @inject(DiTypes.voiceChannels.VoiceChannelSettingsRepository)
    private settings: VoiceChannelSettingsRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: GetVoiceChannelSettingsInput,
  ): Promise<ResultType<VoiceChannelSettings, AppError>> {
    const settings = await this.settings.findByGuildDiscordId(input.guildId);
    if (settings.isErr()) return errRes(settings.error);
    if (settings.value) return okRes(settings.value);

    const guildId = await this.guilds.ensure(input.guildId, this.dates.now());
    if (guildId.isErr()) return errRes(guildId.error);
    return okRes(VoiceChannelSettings.default(guildId.value));
  }
}
