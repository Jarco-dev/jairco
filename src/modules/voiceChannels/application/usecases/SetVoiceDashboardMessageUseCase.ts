import { inject, injectable } from "inversify";
import type { SetVoiceDashboardMessageInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class SetVoiceDashboardMessageUseCase
  implements UseCase<SetVoiceDashboardMessageInput, void>
{
  constructor(@inject(VoiceChannelEditor) private editor: VoiceChannelEditor) {}

  execute(
    input: SetVoiceDashboardMessageInput,
  ): Promise<ResultType<void, AppError>> {
    return this.editor.edit(input.channelId, (channel) =>
      okRes(channel.setDashboardMessage(input.messageId)),
    );
  }
}
