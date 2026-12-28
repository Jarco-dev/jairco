import {
  escapeMarkdown,
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
import { VoiceChannelLogger } from "@/modules/voiceChannels/presenter/discord/services/VoiceChannelLogger.ts";
import { VoiceContextResolver } from "@/modules/voiceChannels/presenter/discord/services/VoiceContextResolver.ts";
import { VoiceRenameLimiter } from "@/modules/voiceChannels/presenter/discord/services/VoiceRenameLimiter.ts";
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
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { formatDate } from "@/shared/presenter/discord/lib/formatDate.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class RenameVoiceModal extends ModalHandler {
  static readonly NAME = "renameVoiceModal";
  readonly name = RenameVoiceModal.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(VoiceRenameLimiter) private renames: VoiceRenameLimiter,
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
    name = "",
  ): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(CustomId.encode(RenameVoiceModal.NAME, channelId).encoded)
      .setTitle(t.get("messages.voice.rename"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.voice.name"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("name")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(VOICE_CHANNEL_RULES.MAX_NAME_LENGTH)
              .setRequired(true)
              .setValue(name),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ModalBuilder {
    return RenameVoiceModal.build(t, channelId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Depends on the channel, so this is checked while handling it. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: ModalSubmitInteraction,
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

    const { channel, actor } = context.value;
    const name = i.fields.getTextInputValue("name").trim();
    if (!name) return errRes(AppError.validation("Name is empty"));
    const recorded = await this.renames.record(channel.id);
    if (recorded.isErr()) return errRes(recorded.error);
    const applied = await this.dashboard.update(i, channel, {
      apply: () => channel.setName(name),
    });
    if (applied.isErr()) return errRes(applied.error);
    if (applied.value)
      await this.channelLogger.log(channel, "renamed", {
        actor: userMention(actor.userId),
        name: escapeMarkdown(name),
      });
    return okRes(undefined);
  }
}
