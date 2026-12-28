import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { TransferVoiceChannelInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class TransferVoiceChannelUseCase
  implements UseCase<TransferVoiceChannelInput, "transferred" | "ownsAnother">
{
  constructor(
    @inject(VoiceChannelEditor) private editor: VoiceChannelEditor,
    @inject(DiTypes.voiceChannels.VoiceChannelRepository)
    private channels: VoiceChannelRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  /** The target has to be in the call. */
  async execute(
    input: TransferVoiceChannelInput,
  ): Promise<ResultType<"transferred" | "ownsAnother", AppError>> {
    const { guildId, channelId, actor, targetId } = input;
    const owned = await this.channels.findByOwner(guildId, targetId);
    if (owned.isErr()) return errRes(owned.error);
    if (owned.value && owned.value.discordId !== channelId)
      return okRes("ownsAnother");

    const id = await this.users.ensure(targetId, this.dates.now());
    if (id.isErr()) return errRes(id.error);
    const result = await this.editor.edit(channelId, (channel) =>
      channel.transfer(actor, { id: id.value, discordId: targetId }),
    );
    if (result.isErr()) return errRes(result.error);
    return okRes("transferred");
  }
}
