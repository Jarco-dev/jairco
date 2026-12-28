import {
  ButtonBuilder,
  type ButtonInteraction,
  ButtonStyle,
  MessageFlags,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VoiceTransferMessage } from "@/modules/voiceChannels/presenter/discord/messages/VoiceTransferMessage.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class OpenVoiceTransferButton extends ButtonHandler {
  static readonly NAME = "openVoiceTransfer";
  readonly name = OpenVoiceTransferButton.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(OpenVoiceTransferButton.NAME, channelId).encoded,
      )
      .setLabel(t.get("messages.voice.transfer"))
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ButtonBuilder {
    return OpenVoiceTransferButton.build(t, channelId);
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
    if (!stored.hasOwnerRights(actor)) return errRes(AppError.unauthorized());

    const t = this.translator.forLocale(resolveLocale(i));
    const candidates = channel.members
      .filter(
        (member) =>
          !member.user.bot &&
          !stored.isOwner(member.id) &&
          member.id !== actor.userId,
      )
      .map((member) => ({ id: member.id, name: member.displayName }));
    if (candidates.length === 0) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Warning,
        "messages.voice.nobodyElse",
      );
      return okRes(undefined);
    }
    await i.reply({
      ...new VoiceTransferMessage(t, channel.id, candidates).build(),
      flags: [MessageFlags.IsComponentsV2, MessageFlags.Ephemeral],
    });
    return okRes(undefined);
  }
}
