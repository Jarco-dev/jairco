import { inject, injectable } from "inversify";
import type { VoiceChannelInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class DeleteVoiceChannelUseCase
  implements UseCase<VoiceChannelInput, void>
{
  constructor(@inject(VoiceChannelEditor) private editor: VoiceChannelEditor) {}

  execute(input: VoiceChannelInput): Promise<ResultType<void, AppError>> {
    return this.editor.delete(input.channelId);
  }
}
