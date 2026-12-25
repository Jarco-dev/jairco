import { inject, injectable } from "inversify";
import type { RestoreVoiceChannelInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";

/** Undoes a change that couldn't be applied in Discord. */
@injectable()
export class RestoreVoiceChannelUseCase
  implements UseCase<RestoreVoiceChannelInput, void>
{
  constructor(@inject(VoiceChannelEditor) private editor: VoiceChannelEditor) {}

  execute(
    input: RestoreVoiceChannelInput,
  ): Promise<ResultType<void, AppError>> {
    return this.editor.edit(input.channelId, (channel) => {
      channel.restore(input.previous);
      return okRes(undefined);
    });
  }
}
