import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { ClaimVoiceChannelInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import type { ClaimVoiceChannelOutcome } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
export type ClaimVoiceChannelOutput =
  ClaimVoiceChannelOutcome | { type: "ownsAnother" };

@injectable()
export class ClaimVoiceChannelUseCase
  implements UseCase<ClaimVoiceChannelInput, ClaimVoiceChannelOutput>
{
  constructor(
    @inject(VoiceChannelEditor) private editor: VoiceChannelEditor,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(DiTypes.voiceChannels.VoiceChannelRepository)
    private channels: VoiceChannelRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: ClaimVoiceChannelInput,
  ): Promise<ResultType<ClaimVoiceChannelOutput, AppError>> {
    const { guildId, channelId, actor, presentIds } = input;
    const settings = await this.getSettings.execute({ guildId });
    if (settings.isErr()) return errRes(settings.error);
    const owned = await this.channels.findByOwner(guildId, actor.userId);
    if (owned.isErr()) return errRes(owned.error);
    if (owned.value && owned.value.discordId !== channelId)
      return okRes({ type: "ownsAnother" });

    const now = this.dates.now();
    const id = await this.users.ensure(actor.userId, now);
    if (id.isErr()) return errRes(id.error);
    return this.editor.edit(channelId, (channel) =>
      okRes(
        channel.claim(
          actor,
          { id: id.value, discordId: actor.userId },
          {
            presentIds,
            now,
            delayMinutes: settings.value.claimDelayMinutes,
          },
        ),
      ),
    );
  }
}
