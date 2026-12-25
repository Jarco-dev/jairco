import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { GuildRepository } from "@/modules/guilds/application/interfaces/GuildRepository.ts";
import type { UserRepository } from "@/modules/users/application/interfaces/UserRepository.ts";
import type { CreateVoiceChannelInput } from "@/modules/voiceChannels/application/dtos/VoiceChannelDto.ts";
import type { VoiceChannelRepository } from "@/modules/voiceChannels/application/interfaces/VoiceChannelRepository.ts";
import { PersonalVoiceChannel } from "@/modules/voiceChannels/domain/entities/PersonalVoiceChannel.ts";
import type { DateProvider } from "@/shared/application/interfaces/DateProvider.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import type { UseCase } from "@/shared/kernel/types/UseCase.ts";
@injectable()
export class CreateVoiceChannelUseCase
  implements UseCase<CreateVoiceChannelInput, void>
{
  constructor(
    @inject(DiTypes.voiceChannels.VoiceChannelRepository)
    private channels: VoiceChannelRepository,
    @inject(DiTypes.guild.GuildRepository) private guilds: GuildRepository,
    @inject(DiTypes.users.UserRepository) private users: UserRepository,
    @inject(DiTypes.shared.DateProvider) private dates: DateProvider,
  ) {}

  async execute(
    input: CreateVoiceChannelInput,
  ): Promise<ResultType<void, AppError>> {
    const now = this.dates.now();
    const guildId = await this.guilds.ensure(input.guildId, now);
    if (guildId.isErr()) return errRes(guildId.error);
    const ownerId = await this.users.ensure(input.ownerId, now);
    if (ownerId.isErr()) return errRes(ownerId.error);

    return this.channels.save(
      PersonalVoiceChannel.create({
        guildId: guildId.value,
        discordId: input.channelId,
        owner: { id: ownerId.value, discordId: input.ownerId },
        locked: input.locked,
        hidden: input.hidden,
        createdAt: now,
      }),
    );
  }
}
