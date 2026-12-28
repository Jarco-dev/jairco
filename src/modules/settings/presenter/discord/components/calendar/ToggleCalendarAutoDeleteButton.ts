import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import { GetCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/GetCalendarSettingsUseCase.ts";
import { UpdateCalendarSettingsUseCase } from "@/modules/calendar/application/usecases/UpdateCalendarSettingsUseCase.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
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
export class ToggleCalendarAutoDeleteButton extends ButtonHandler {
  static readonly NAME = "toggleCalendarAutoDelete";
  readonly name = ToggleCalendarAutoDeleteButton.NAME;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(GetCalendarSettingsUseCase)
    private getSettings: GetCalendarSettingsUseCase,
    @inject(UpdateCalendarSettingsUseCase)
    private updateSettings: UpdateCalendarSettingsUseCase,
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
      .setCustomId(
        CustomId.encode(ToggleCalendarAutoDeleteButton.NAME, stateId).encoded,
      )
      .setLabel(
        t.get(
          enabled ? "messages.settings.disable" : "messages.settings.enable",
        ),
      )
      .setStyle(enabled ? ButtonStyle.Danger : ButtonStyle.Success)
      .setDisabled(!canToggle);
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleCalendarAutoDeleteButton.build(t, stateId);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ConfigureCalendar;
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
      changes: { autoDelete: !settings.value.autoDelete },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
