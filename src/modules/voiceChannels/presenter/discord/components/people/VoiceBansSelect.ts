import {
  type AnySelectMenuInteraction,
  MessageFlags,
  type UserSelectMenuBuilder,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import {
  buildVoiceUserListSelect,
  formatUserListChanges,
  getUserListChanges,
} from "@/modules/voiceChannels/presenter/discord/lib/voiceUserList.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceModerator } from "@/modules/voiceChannels/presenter/discord/services/VoiceModerator.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { SelectMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class VoiceBansSelect extends SelectMenuHandler<UserSelectMenuBuilder> {
  static readonly NAME = "voiceBans";
  readonly name = VoiceBansSelect.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(VoiceModerator) private moderator: VoiceModerator,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    channelId?: string,
    userIds: string[] = [],
  ): UserSelectMenuBuilder {
    return buildVoiceUserListSelect(
      CustomId.encode(VoiceBansSelect.NAME, channelId).encoded,
      t.get("messages.voice.selectUsers"),
      userIds,
    );
  }

  getBuilder(t: LocaleTranslator, channelId?: string): UserSelectMenuBuilder {
    return VoiceBansSelect.build(t, channelId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: AnySelectMenuInteraction,
    channelId?: string,
  ): Promise<ResultType<void, AppError>> {
    const context = await this.contexts.getManaged(i, channelId);
    if (context.isErr()) return errRes(context.error);
    const { channel, stored, actor } = context.value;
    const { addedIds, removedIds } = getUserListChanges(i);
    const banned: string[] = [];
    const refused: string[] = [];
    for (const userId of addedIds) {
      const isPrepared = await this.moderator.prepareBan(context.value, userId);
      if (isPrepared.isErr()) return errRes(isPrepared.error);
      (isPrepared.value ? banned : refused).push(userId);
    }

    const applied = await this.dashboard.update(i, channel, {
      view: "people",
      previous: stored,
      bans: { ban: banned, unban: removedIds },
    });
    if (applied.isErr()) return errRes(applied.error);
    if (applied.value) {
      for (const userId of banned)
        await this.moderator.disconnect(channel, userId);
    }
    if (refused.length > 0) {
      await i.followUp({
        ...new StatusMessage(
          this.translator.forLocale(resolveLocale(i)),
          StatusMessageType.Error,
          "messages.voice.cantModerate",
          { users: refused.map((id) => userMention(id)).join(", ") },
        ).build(),
        flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
      });
    }
    if (applied.value && (banned.length > 0 || removedIds.length > 0))
      await this.channelLogger.log(channel, "bansChanged", {
        actor: userMention(actor.userId),
        changes: formatUserListChanges(banned, removedIds),
      });
    return okRes(undefined);
  }
}
