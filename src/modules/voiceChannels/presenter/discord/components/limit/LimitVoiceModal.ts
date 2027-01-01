import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type { VoiceLimitPanelData } from "@/modules/voiceChannels/presenter/discord/states/VoiceLimitPanelState.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import { okRes } from "@/shared/kernel/lib/OkResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";
import { replyStatus } from "@/shared/presenter/discord/lib/replyStatus.ts";
import { resolveLocale } from "@/shared/presenter/discord/lib/resolveLocale.ts";
import { StatusMessageType } from "@/shared/presenter/discord/messages/shared/StatusMessage.ts";
@injectable()
export class LimitVoiceModal extends ModalHandler {
  static readonly NAME = "limitVoiceModal";
  readonly name = LimitVoiceModal.NAME;

  constructor(
    @inject(DiTypes.voiceChannels.VoiceLimitPanel)
    private panel: Panel<VoiceLimitPanelData>,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    userLimit = 0,
  ): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(CustomId.encode(LimitVoiceModal.NAME, stateId).encoded)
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

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return LimitVoiceModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  /** Only the user who opened the panel can use it, the panel checks that. */
  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.DefaultBit;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    const input = i.fields.getTextInputValue("limit").trim();
    if (!/^\d{1,2}$/.test(input)) {
      await replyStatus(
        i,
        this.translator.forLocale(resolveLocale(i)),
        StatusMessageType.Error,
        "messages.voice.invalidLimit",
        { max: VOICE_CHANNEL_RULES.MAX_USER_LIMIT },
      );
      return okRes(undefined);
    }

    return this.panel.update(i, stateId, { userLimit: Number(input) });
  }
}
