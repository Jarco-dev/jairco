import {
  ChannelType,
  type DMChannel,
  type NonThreadGuildBasedChannel,
} from "discord.js";
import { inject, injectable } from "inversify";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { UpdateVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceChannelSettingsUseCase.ts";
import { VoiceChannelLifecycle } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLifecycle.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
@injectable()
export class VoiceChannelDeleteEvent extends EventHandler<"channelDelete"> {
  readonly event = "channelDelete" as const;

  constructor(
    @inject(VoiceChannelLifecycle) private lifecycle: VoiceChannelLifecycle,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(UpdateVoiceChannelSettingsUseCase)
    private updateSettings: UpdateVoiceChannelSettingsUseCase,
  ) {
    super();
  }

  async handle(
    channel: DMChannel | NonThreadGuildBasedChannel,
  ): Promise<ResultType<void, AppError>> {
    if (channel.type === ChannelType.GuildVoice) {
      const forgotten = await this.lifecycle.forget(channel.id);
      if (forgotten.isErr()) return errRes(forgotten.error);
    }
    if (
      channel.type !== ChannelType.GuildVoice &&
      channel.type !== ChannelType.GuildCategory
    )
      return okRes(undefined);

    const guildId = channel.guild.id;
    const settings = await this.getSettings.execute({ guildId });
    if (settings.isErr()) return errRes(settings.error);
    const { triggerChannelId, categoryId } = settings.value;
    if (channel.id !== triggerChannelId && channel.id !== categoryId)
      return okRes(undefined);
    // This also disables the feature, because it can't work without them
    const updated = await this.updateSettings.execute({
      guildId,
      changes:
        channel.id === categoryId
          ? { categoryId: null }
          : { triggerChannelId: null },
    });
    if (updated.isErr()) return errRes(updated.error);
    return okRes(undefined);
  }
}
