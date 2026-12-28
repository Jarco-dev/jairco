import {
  type AnySelectMenuInteraction,
  channelMention,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GuildTranslator } from "@/modules/guilds/application/services/GuildTranslator.ts";
import { UpdateVoiceAccessUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceAccessUseCase.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceAccess } from "@/modules/voiceChannels/domain/values/VoiceAccess.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { getPresentIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import {
  formatUserListChanges,
  getUserListChanges,
} from "@/modules/voiceChannels/presenter/discord/lib/voiceUserList.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import {
  type VoiceContext,
  VoiceContextResolver,
} from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
/** Changes the admins and the whitelist, using the selects in the people panel. */
@injectable()
export class VoiceAccessChanger {
  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(UpdateVoiceAccessUseCase)
    private updateAccess: UpdateVoiceAccessUseCase,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GuildTranslator) private guildTranslator: GuildTranslator,
  ) {}

  async change(
    i: AnySelectMenuInteraction,
    channelId: string | undefined,
    access: VoiceAccess,
  ): Promise<ResultType<void, AppError>> {
    const context = await this.contexts.getManaged(i, channelId);
    if (context.isErr()) return errRes(context.error);
    const { channel, stored, actor } = context.value;
    const { addedIds, removedIds } = getUserListChanges(i);
    const updated = await this.updateAccess.execute({
      channelId: channel.id,
      actor,
      access,
      addUserIds: addedIds,
      removeUserIds: removedIds,
    });
    if (updated.isErr()) return errRes(updated.error);
    if (updated.value !== "updated") {
      await replyStatus(
        i,
        this.translator.forLocale(resolveLocale(i)),
        StatusMessageType.Error,
        `messages.voice.${updated.value}`,
        { max: VOICE_CHANNEL_RULES.MAX_MEMBERS_PER_ACCESS },
      );
      return okRes(undefined);
    }

    const applied = await this.dashboard.update(i, channel, {
      view: "people",
      previous: stored,
    });
    if (applied.isErr()) return errRes(applied.error);
    if (!applied.value) return okRes(undefined);
    if (addedIds.length > 0 || removedIds.length > 0)
      await this.channelLogger.log(channel, `${access}Changed`, {
        actor: userMention(actor.userId),
        changes: formatUserListChanges(addedIds, removedIds),
      });
    const lostAccessIds = access === "admin" ? removedIds : addedIds;
    await this.notifyAdmins(
      context.value,
      access === "admin" ? addedIds.filter((id) => !stored.isAdmin(id)) : [],
      // Admins that are whitelisted instead aren't admin anymore
      lostAccessIds.filter((id) => stored.isAdmin(id)),
    );
    return okRes(undefined);
  }

  private async notifyAdmins(
    { channel, stored }: VoiceContext,
    grantedIds: string[],
    revokedIds: string[],
  ): Promise<void> {
    const t = await this.guildTranslator.forGuild(channel.guild.id);
    const params = { channel: channelMention(channel.id) };
    if (grantedIds.length > 0) {
      const message = new StatusMessage(
        t,
        StatusMessageType.Success,
        "messages.voice.adminGranted",
        params,
      ).build();
      await this.notifier.sendInSideChat(channel, grantedIds, message);
    }

    const message = new StatusMessage(
      t,
      StatusMessageType.Warning,
      "messages.voice.adminRevoked",
      params,
    ).build();
    const presentIds = getPresentIds(channel);
    // Without access they can only read the side chat of a restricted channel during the call
    const isOpen = !stored.locked && !stored.hidden;
    const readerIds = revokedIds.filter(
      (id) => isOpen || presentIds.includes(id),
    );
    if (readerIds.length > 0)
      await this.notifier.sendInSideChat(channel, readerIds, message);
    for (const id of revokedIds.filter((id) => !readerIds.includes(id)))
      await this.notifier.sendElsewhere(channel.guild, id, message);
  }
}
