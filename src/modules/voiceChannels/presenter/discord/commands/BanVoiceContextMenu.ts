import {
  ApplicationCommandType,
  ContextMenuCommandBuilder,
  MessageFlags,
  type UserContextMenuCommandInteraction,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { VoiceChannelSync } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceChannelSync.ts";
import { formatUserListChanges } from "@/modules/voiceChannels/presenter/discord/lib/voiceUserList.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceModerator } from "@/modules/voiceChannels/presenter/discord/services/VoiceModerator.ts";
import { VoiceNotifier } from "@/modules/voiceChannels/presenter/discord/services/VoiceNotifier.ts";
import type { Translator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import { UserContextMenuHandler } from "@/shared/presenter/discord/interfaces/handlers/ContextMenuHandler.ts";
import { getBuilderTranslator } from "@/shared/presenter/discord/lib/getBuilderTranslator.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import {
  StatusMessage,
  StatusMessageType,
} from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class BanVoiceContextMenu extends UserContextMenuHandler {
  constructor(
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(VoiceModerator) private moderator: VoiceModerator,
    @inject(DiTypes.voiceChannels.VoiceChannelSync)
    private channelSync: VoiceChannelSync,
    @inject(VoiceNotifier) private notifier: VoiceNotifier,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
  ) {
    super();
  }

  getBuilder(): ContextMenuCommandBuilder {
    const { t, tAll } = getBuilderTranslator(
      this.translator,
      "contextMenus.banVoice",
    );
    return new ContextMenuCommandBuilder()
      .setType(ApplicationCommandType.User)
      .setName(t("name"))
      .setNameLocalizations(tAll("name"));
  }

  handle(
    i: UserContextMenuCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    return this.notifier.runMenu(i, () => this.ban(i));
  }

  private async ban(
    i: UserContextMenuCommandInteraction,
  ): Promise<ResultType<void, AppError>> {
    const context = await this.contexts.getManaged(i);
    if (context.isErr()) return errRes(context.error);
    const t = this.translator.forLocale(resolveLocale(i));
    const { channel, stored, actor } = context.value;
    const { targetId } = i;
    const user = userMention(targetId);
    const isPrepared = await this.moderator.prepareBan(context.value, targetId);
    if (isPrepared.isErr()) return errRes(isPrepared.error);
    if (!isPrepared.value) {
      await this.notifier.replyToMenu(
        i,
        new StatusMessage(
          t,
          StatusMessageType.Error,
          "messages.voice.cantModerate",
          { users: user },
        ).build(),
      );
      return okRes(undefined);
    }

    await i.deferReply({ flags: MessageFlags.Ephemeral });
    const isBanned = await this.channelSync.sync(channel, {
      bans: { ban: [targetId] },
      previous: stored,
    });
    if (isBanned) await this.moderator.disconnect(channel, targetId);
    await this.notifier.replyToMenu(
      i,
      new StatusMessage(
        t,
        isBanned ? StatusMessageType.Success : StatusMessageType.Error,
        isBanned ? "messages.voice.banned" : "messages.voice.syncFailed",
        { user },
      ).build(),
    );
    if (isBanned)
      await this.channelLogger.log(channel, "bansChanged", {
        actor: userMention(actor.userId),
        changes: formatUserListChanges([targetId], []),
      });
    return okRes(undefined);
  }
}
