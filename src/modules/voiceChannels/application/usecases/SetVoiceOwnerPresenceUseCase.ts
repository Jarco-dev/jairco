import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SetVoiceOwnerPresenceInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class SetVoiceOwnerPresenceUseCase
  implements UseCase<SetVoiceOwnerPresenceInput, void>
{
  constructor(
    @inject(VoiceChannelEditor) private editor: VoiceChannelEditor,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  execute(
    input: SetVoiceOwnerPresenceInput,
  ): Promise<ResultType<void, AppError>> {
    return this.editor.edit(input.channelId, (channel) =>
      okRes(
        channel.setOwnerPresence(
          input.presentIds.includes(channel.owner.discordId),
          this.dates.now(),
        ),
      ),
    );
  }
}
