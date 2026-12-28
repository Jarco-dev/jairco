import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import { RenameVoiceModal } from "@/modules/voiceChannels/presenter/discord/components/dashboard/RenameVoiceModal.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceRenameLimiter } from "@/modules/voiceChannels/presenter/discord/services/VoiceRenameLimiter.ts";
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
export class RenameVoiceButton extends ButtonHandler {
  static readonly NAME = "renameVoice";
  readonly name = RenameVoiceButton.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(VoiceRenameLimiter) private renames: VoiceRenameLimiter,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(RenameVoiceButton.NAME, channelId).encoded)
      .setLabel(t.get("messages.voice.rename"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return RenameVoiceButton.build(t, channelId);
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
    const context = await this.contexts.getManaged(i, channelId);
    if (context.isErr()) return errRes(context.error);
    const t = this.translator.forLocale(resolveLocale(i));
    const availableAt = await this.renames.getAvailableAt(
      context.value.channel.id,
    );
    if (availableAt) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "messages.voice.renameLimit",
        {
          max: VOICE_CHANNEL_RULES.MAX_RENAMES,
          time: formatDate(availableAt, "R"),
        },
      );
      return okRes(undefined);
    }
    await i.showModal(
      RenameVoiceModal.build(t, channelId, context.value.channel.name),
    );
    return okRes(undefined);
  }
}
