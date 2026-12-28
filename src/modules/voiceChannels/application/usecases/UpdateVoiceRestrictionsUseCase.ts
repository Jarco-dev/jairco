import { inject, injectable } from "inversify";
import type { UpdateVoiceRestrictionsInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class UpdateVoiceRestrictionsUseCase
  implements UseCase<UpdateVoiceRestrictionsInput, void>
{
  constructor(@inject(VoiceChannelEditor) private editor: VoiceChannelEditor) {}

  execute(
    input: UpdateVoiceRestrictionsInput,
  ): Promise<ResultType<void, AppError>> {
    const { channelId, actor, locked, hidden } = input;
    return this.editor.edit(channelId, (channel) =>
      channel.setRestrictions(actor, { locked, hidden }),
    );
  }
}
