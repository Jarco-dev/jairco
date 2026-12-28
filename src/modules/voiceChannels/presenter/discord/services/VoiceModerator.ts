import type { VoiceChannel } from "discord.js";
import { inject, injectable } from "inversify";
import { RevokeVoiceAccessUseCase } from "@/modules/voiceChannels/application/usecases/RevokeVoiceAccessUseCase.ts";
import { getPresentIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import type { VoiceContext } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { PermissionChecker } from "@/shared/presenter/discord/services/PermissionChecker.ts";
/** Checks who can be kicked and banned, for both the dashboard and the context menus. */
@injectable()
export class VoiceModerator {
  constructor(
    @inject(PermissionChecker) private permissions: PermissionChecker,
    @inject(RevokeVoiceAccessUseCase)
    private revokeAccess: RevokeVoiceAccessUseCase,
  ) {}

  async canKick(
    { channel, stored, actor }: VoiceContext,
    targetId: string,
  ): Promise<ResultType<boolean, AppError>> {
    if (!stored.canModerate(actor, targetId)) return okRes(false);
    const member = await channel.guild.members
      .fetch(targetId)
      .catch(() => null);
    if (!member) return okRes(true);
    const permissions = await this.permissions.getForMember(member);
    if (permissions.isErr()) return errRes(permissions.error);
    return okRes(!permissions.value.has("BypassVoiceModeration"));
  }

  /** Takes away their access, the ban itself is a permission in Discord. */
  async prepareBan(
    context: VoiceContext,
    targetId: string,
  ): Promise<ResultType<boolean, AppError>> {
    // Someone else has to become the owner first
    if (context.stored.isOwner(targetId)) return okRes(false);
    const canKick = await this.canKick(context, targetId);
    if (canKick.isErr() || !canKick.value) return canKick;
    const revoked = await this.revokeAccess.execute({
      channelId: context.channel.id,
      actor: context.actor,
      targetId,
    });
    if (revoked.isErr()) return errRes(revoked.error);
    return okRes(true);
  }

  /** Returns false when they aren't in the call. */
  async disconnect(channel: VoiceChannel, targetId: string): Promise<boolean> {
    if (!getPresentIds(channel).includes(targetId)) return false;
    const member = await channel.guild.members.fetch(targetId);
    await member.voice.disconnect();
    return true;
  }
}
