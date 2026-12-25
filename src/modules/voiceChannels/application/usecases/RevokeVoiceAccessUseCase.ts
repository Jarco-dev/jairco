import { inject, injectable } from "inversify";
import type { RevokeVoiceAccessInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class RevokeVoiceAccessUseCase
  implements UseCase<RevokeVoiceAccessInput, void>
{
  constructor(@inject(VoiceChannelEditor) private editor: VoiceChannelEditor) {}

  execute(input: RevokeVoiceAccessInput): Promise<ResultType<void, AppError>> {
    return this.editor.edit(input.channelId, (channel) =>
      channel.revokeAccess(input.actor, input.targetId),
    );
  }
}
