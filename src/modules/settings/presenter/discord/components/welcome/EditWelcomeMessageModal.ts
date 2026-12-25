import {
  LabelBuilder,
  ModalBuilder,
  type ModalSubmitInteraction,
  TextInputStyle,
} from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { UpdateWelcomeSettingsUseCase } from "@/modules/welcome/application/usecases/UpdateWelcomeSettingsUseCase.ts";
import { WELCOME_MESSAGE_RULES } from "@/modules/welcome/domain/rules/WelcomeMessageRules.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ModalHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class EditWelcomeMessageModal extends ModalHandler {
  static readonly NAME = "editWelcomeMessageModal";
  readonly name = EditWelcomeMessageModal.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(UpdateWelcomeSettingsUseCase)
    private updateSettings: UpdateWelcomeSettingsUseCase,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    message?: string | null,
  ): ModalBuilder {
    return new ModalBuilder()
      .setCustomId(
        CustomId.encode(EditWelcomeMessageModal.NAME, stateId).encoded,
      )
      .setTitle(t.get("messages.welcomeSettings.edit"))
      .addLabelComponents(
        new LabelBuilder()
          .setLabel(t.get("messages.welcomeSettings.message"))
          .setTextInputComponent((input) =>
            input
              .setCustomId("message")
              .setStyle(TextInputStyle.Paragraph)
              .setMaxLength(WELCOME_MESSAGE_RULES.MAX_LENGTH)
              .setRequired(true)
              .setValue(message ?? ""),
          ),
      );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ModalBuilder {
    return EditWelcomeMessageModal.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageWelcome;
  }

  async handle(
    i: ModalSubmitInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const message = i.fields.getTextInputValue("message").trim() || null;
    const updated = await this.updateSettings.execute({
      guildId: i.guildId,
      changes: { message },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
