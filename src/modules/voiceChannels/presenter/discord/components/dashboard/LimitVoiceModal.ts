import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
  userMention,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GuildTranslator } from "@/modules/guilds/application/services/GuildTranslator.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceDashboard } from "@/modules/voiceChannels/presenter/discord/interfaces/VoiceDashboard.ts";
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
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class LimitVoiceModal extends ModalHandler {
  static readonly NAME = "limitVoiceModal";
  readonly name = LimitVoiceModal.NAME;

  constructor(
    @inject(VoiceContextResolver) private contexts: VoiceContextResolver,
    @inject(DiTypes.voiceChannels.VoiceDashboard)
    private dashboard: VoiceDashboard,
    @inject(VoiceChannelLogger) private channelLogger: VoiceChannelLogger,
    @inject(DiTypes.shared.Translator) private translator: Translator,
    @inject(GuildTranslator) private guildTranslator: GuildTranslator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    channelId?: string,
    userLimit = 0,
  ): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(CustomId.encode(LimitVoiceModal.NAME, channelId).encoded)
      .setTitle(t.get("messages.voice.limit"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.voice.limit"))
          .setDescription(
            t.get("messages.voice.limitDescription", {
              max: VOICE_CHANNEL_RULES.MAX_USER_LIMIT,
            }),
          )
          .setTextInputComponent((input) =>
            input
              .setCustomId("limit")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(2)
              .setRequired(true)
              .setValue(String(userLimit)),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, channelId?: string): ModalBuilder {
    return LimitVoiceModal.build(t, channelId);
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
    const { channel, actor } = context.value;
    const input = i.fields.getTextInputValue("limit").trim();
    if (!/^\d{1,2}$/.test(input)) {
      await replyStatus(
        i,
        t,
        StatusMessageType.Error,
        "messages.voice.invalidLimit",
        { max: VOICE_CHANNEL_RULES.MAX_USER_LIMIT },
      );
      return okRes(undefined);
    }

    const userLimit = Number(input);
    const applied = await this.dashboard.update(i, channel, {
      apply: () => channel.setUserLimit(userLimit),
    });
    if (applied.isErr()) return errRes(applied.error);
    if (applied.value) {
      const serverT = await this.guildTranslator.forGuild(channel.guild.id);
      await this.channelLogger.log(channel, "limited", {
        actor: userMention(actor.userId),
        limit: userLimit || serverT.get("messages.voice.unlimited"),
      });
    }
    return okRes(undefined);
  }
}
