import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { UpdateVoiceAccessInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import { VoiceChannelEditor } from "@/modules/voiceChannels/application/services/VoiceChannelEditor.ts";
import type { SetVoiceAccessOutcome } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { VoiceUser } from "@/modules/voiceChannels/domain/values/VoiceUser.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class UpdateVoiceAccessUseCase
  implements UseCase<UpdateVoiceAccessInput, SetVoiceAccessOutcome>
{
  constructor(
    @inject(VoiceChannelEditor) private editor: VoiceChannelEditor,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: UpdateVoiceAccessInput,
  ): Promise<ResultType<SetVoiceAccessOutcome, AppError>> {
    const { channelId, actor, access, addUserIds, removeUserIds } = input;
    const now = this.dates.now();
    const added: VoiceUser[] = [];
    for (const discordId of addUserIds) {
      const id = await this.users.ensure(discordId, now);
      if (id.isErr()) return errRes(id.error);
      added.push({ id: id.value, discordId });
    }
    return this.editor.edit(channelId, (channel) =>
      channel.setAccess(actor, access, added, removeUserIds),
    );
  }
}
