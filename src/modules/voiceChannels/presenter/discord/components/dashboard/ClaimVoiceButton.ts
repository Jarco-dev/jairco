import {
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { ClaimVoiceChannelUseCase } from "@/modules/voiceChannels/application/usecases/ClaimVoiceChannelUseCase.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { getPresentIds } from "@/modules/voiceChannels/presenter/discord/lib/voicePresence.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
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
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class ClaimVoiceButton extends ButtonHandler {
  static readonly NAME = "claimVoice";
  readonly name = ClaimVoiceButton.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(ClaimVoiceChannelUseCase)
    private claimChannel: ClaimVoiceChannelUseCase,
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
    isClaimable = false,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(ClaimVoiceButton.NAME, channelId).encoded)
      .setLabel(t.get("messages.voice.claim"))
      .setStyle(isClaimable ? ButtonStyle.Success : ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return ClaimVoiceButton.build(t, channelId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: ButtonInteraction,
    channelId?: string,
  ): Promise<ResultType<void, AppError>> {
    const context = await this.contexts.getCurrent(i, channelId);
    if (context.isErr()) return errRes(context.error);
    const { channel, stored, actor } = context.value;
    const claimed = await this.claimChannel.execute({
      guildId: channel.guild.id,
      channelId: channel.id,
      actor,
      presentIds: getPresentIds(channel),
    });
    if (claimed.isErr()) return errRes(claimed.error);

    const t = this.translator.forLocale(resolveLocale(i));
    const outcome = claimed.value;
    switch (outcome.type) {
      case "tooEarly":
        await replyStatus(
          i,
          t,
          StatusMessageType.Warning,
          "messages.voice.claimTooEarly",
          { time: formatDate(outcome.claimableAt, "R") },
        );
        return okRes(undefined);
      case "alreadyOwner":
      case "ownerPresent":
      case "ownsAnother":
        await replyStatus(
          i,
          t,
          StatusMessageType.Warning,
          `messages.voice.${outcome.type}`,
        );
        return okRes(undefined);
    }

    const applied = await this.dashboard.update(i, channel, {
      previous: stored,
    });
    if (applied.isErr()) return errRes(applied.error);
    if (applied.value)
      await this.channelLogger.log(channel, "claimed", {
        user: userMention(actor.userId),
      });
    return okRes(undefined);
  }
}
