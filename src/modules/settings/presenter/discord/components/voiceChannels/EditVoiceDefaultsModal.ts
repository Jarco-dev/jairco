import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { UpdateVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceChannelSettingsUseCase.ts";
import type { VoiceChannelSettings } from "@/modules/voiceChannels/domain/entities/VoiceChannelSettings.ts";
import { VOICE_CHANNEL_RULES } from "@/modules/voiceChannels/domain/rules/VoiceChannelRules.ts";
import type {
  LocaleTranslator,
  Translator,
} from "@/shared/application/interfaces/Translator.ts";
import { AppError, AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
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
export class EditVoiceDefaultsModal extends ModalHandler {
  static readonly NAME = "editVoiceDefaultsModal";
  readonly name = EditVoiceDefaultsModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(UpdateVoiceChannelSettingsUseCase)
    private updateSettings: UpdateVoiceChannelSettingsUseCase,
    @inject(DiTypes.shared.Translator) private translator: Translator,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    settings?: VoiceChannelSettings,
  ): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(
        CustomId.encode(EditVoiceDefaultsModal.NAME, stateId).encoded,
      )
      .setTitle(t.get("messages.voiceChannelsSettings.edit"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.voiceChannelsSettings.modal.name"))
          .setDescription(
            t.get("messages.voiceChannelsSettings.modal.nameDescription"),
          )
          .setTextInputComponent((input) =>
            input
              .setCustomId("name")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(VOICE_CHANNEL_RULES.MAX_NAME_LENGTH)
              .setRequired(true)
              .setValue(settings?.nameTemplate ?? ""),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.voiceChannelsSettings.modal.limit"))
          .setDescription(
            t.get("messages.voiceChannelsSettings.modal.limitDescription", {
              max: VOICE_CHANNEL_RULES.MAX_USER_LIMIT,
            }),
          )
          .setTextInputComponent((input) =>
            input
              .setCustomId("limit")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(2)
              .setRequired(true)
              .setValue(String(settings?.userLimit ?? 0)),
          ),
        new LabelBuilder()
          .setLabel(t.get("messages.voiceChannelsSettings.modal.delay"))
          .setDescription(
            t.get("messages.voiceChannelsSettings.modal.delayDescription", {
              max: VOICE_CHANNEL_RULES.MAX_CLAIM_DELAY_MINUTES,
            }),
          )
          .setTextInputComponent((input) =>
            input
              .setCustomId("delay")
              .setStyle(TextInputStyle.Short)
              .setMaxLength(2)
              .setRequired(true)
              .setValue(String(settings?.claimDelayMinutes ?? 0)),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return EditVoiceDefaultsModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ConfigureVoiceChannels;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const updated = await this.updateSettings.execute({
      guildId: i.guildId,
      changes: {
        nameTemplate: i.fields.getTextInputValue("name").trim(),
        userLimit: this.getNumber(i, "limit"),
        claimDelayMinutes: this.getNumber(i, "delay"),
      },
    });
    if (updated.isErr()) {
      if (updated.error.code !== AppErrorCodes.ValidationFailed)
        return errRes(updated.error);
      await replyStatus(
        i,
        this.translator.forLocale(resolveLocale(i)),
        StatusMessageType.Error,
        "messages.voiceChannelsSettings.invalid",
      );
      return okRes(undefined);
    }
    return this.panel.update(i, stateId);
  }

  /** Anything that isn't a whole number is refused by the settings. */
  private getNumber(i: ModalSubmitInteraction, field: string): number {
    const value = i.fields.getTextInputValue(field).trim();
    return /^\d+$/.test(value) ? Number(value) : Number.NaN;
  }
}
