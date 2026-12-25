import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import {
  EMPTY_SELECTION,
  type SettingsPanelData,
} from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { AppError } from "@/shared/kernel/errors/AppError.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class OpenWordSnakeSettingsButton extends ButtonHandler {
  static readonly NAME = "openWordSnakeSettings";
  readonly name = OpenWordSnakeSettingsButton.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
  ) {
    super();
  }

  static build(_t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(
        CustomId.encode(OpenWordSnakeSettingsButton.NAME, stateId).encoded,
      )
      .setEmoji("✏️")
      .setStyle(ButtonStyle.Secondary);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return OpenWordSnakeSettingsButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ManageWordSnake;
  }

  async handle(
    i: ButtonInteraction,
    stateId?: string,
  ): Promise<ResultType<void, AppError>> {
    return this.panel.update(i, stateId, {
      ...EMPTY_SELECTION,
      page: "wordSnake",
    });
  }
}
