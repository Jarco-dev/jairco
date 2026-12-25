import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { GetWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/GetWordSnakeSettingsUseCase.ts";
import { UpdateWordSnakeSettingsUseCase } from "@/modules/wordSnake/application/usecases/UpdateWordSnakeSettingsUseCase.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import { AppError } from "@/shared/kernel/errors/AppError.ts";
import { errRes } from "@/shared/kernel/lib/ErrResult.ts";
import type { ResultType } from "@/shared/kernel/types/ResultType.ts";
import {
  type AppBitFieldResolvable,
  AppPermissionBitField,
} from "@/shared/kernel/values/AppPermissionBitField.ts";
import { ButtonHandler } from "@/shared/presenter/discord/interfaces/handlers/ComponentHandler.ts";
import type { Panel } from "@/shared/presenter/discord/interfaces/Panel.ts";
import { CustomId } from "@/shared/presenter/discord/lib/CustomId.ts";

@injectable()
export class ToggleWordSnakeButton extends ButtonHandler {
  static readonly NAME = "toggleWordSnake";
  readonly name = ToggleWordSnakeButton.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(GetWordSnakeSettingsUseCase)
    private getSettings: GetWordSnakeSettingsUseCase,
    @inject(UpdateWordSnakeSettingsUseCase)
    private updateSettings: UpdateWordSnakeSettingsUseCase,
  ) {
    super();
  }

  static build(
    t: LocaleTranslator,
    stateId?: string,
    enabled = false,
    canToggle = true,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(ToggleWordSnakeButton.NAME, stateId).encoded)
      .setLabel(
        t.get(
          enabled ? "messages.settings.disable" : "messages.settings.enable",
        ),
      )
      .setStyle(enabled ? ButtonStyle.Danger : ButtonStyle.Success)
      .setDisabled(!canToggle);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleWordSnakeButton.build(t, stateId);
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
    if (!i.inCachedGuild())
      return errRes(AppError.unauthorized("Not in a server"));
    const state = await this.panel.getState(i, stateId);
    if (state.isErr()) return errRes(state.error);

    const { guildId } = i;
    const settings = await this.getSettings.execute({ guildId });
    if (settings.isErr()) return errRes(settings.error);
    const updated = await this.updateSettings.execute({
      guildId,
      changes: { enabled: !settings.value.enabled },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
