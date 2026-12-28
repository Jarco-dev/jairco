import { ChannelType, type GuildMember, type VoiceState } from "discord.js";
import { inject, injectable } from "inversify";
import { VoiceChannelLifecycle } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLifecycle.ts";
import {
  getPendingMoveId,
  VoicePendingMoveState,
} from "@/modules/voiceChannels/presenter/discord/states/VoicePendingMoveState.ts";
import { StateService } from "@/shared/application/services/StateService.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { EventHandler } from "@/shared/presenter/discord/interfaces/handlers/EventHandler.ts";
@injectable()
export class VoiceChannelStateUpdateEvent extends EventHandler<"voiceStateUpdate"> {
  readonly event = "voiceStateUpdate" as const;

  constructor(
    @inject(VoiceChannelLifecycle) private lifecycle: VoiceChannelLifecycle,
    @inject(StateService) private states: StateService,
  ) {
    super();
  }

  async handle(
    before: VoiceState,
    after: VoiceState,
  ): Promise<ResultType<void, AppError>> {
    // Muting and streaming trigger this event too
    if (before.channelId === after.channelId) return okRes(undefined);
    const { guild, id, channelId } = after;
    const member =
      after.member ?? (await guild.members.fetch(id).catch(() => null));

    if (before.channelId) {
      const left = await this.lifecycle.handleLeave(
        guild,
        before.channelId,
        member,
      );
      if (left.isErr()) return errRes(left.error);
    }
    if (!channelId || !member) return okRes(undefined);
    if (await this.moveAcceptedRequest(member, channelId))
      return okRes(undefined);
    return this.lifecycle.handleJoin(member, channelId);
  }

  /** Returns whether they were moved, which triggers this event again. */
  private async moveAcceptedRequest(
    member: GuildMember,
    channelId: string,
  ): Promise<boolean> {
    const pending = await this.states.get(
      VoicePendingMoveState,
      getPendingMoveId(member.guild.id, member.id),
    );
    if (pending.isErr()) return false;
    const consumed = await this.states.consume(
      VoicePendingMoveState,
      pending.value,
    );
    if (consumed.isErr() || pending.value.data.channelId === channelId)
      return false;
    const target = member.guild.channels.cache.get(
      pending.value.data.channelId,
    );
    if (target?.type !== ChannelType.GuildVoice) return false;
    return member.voice.setChannel(target).then(
      () => true,
      () => false,
    );
  }
}
