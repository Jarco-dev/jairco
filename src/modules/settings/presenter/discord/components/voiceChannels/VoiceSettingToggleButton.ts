import { ButtonBuilder, type ButtonInteraction, ButtonStyle } from "discord.js";
import { inject, injectable } from "inversify";
import { DiTypes } from "@/di/DiTypes.ts";
import type { SettingsPanelData } from "@/modules/settings/presenter/discord/states/SettingsPanelState.ts";
import { GetVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/GetVoiceChannelSettingsUseCase.ts";
import { UpdateVoiceChannelSettingsUseCase } from "@/modules/voiceChannels/application/usecases/UpdateVoiceChannelSettingsUseCase.ts";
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
export type VoiceSettingToggle =
  "enabled" | "locked" | "hidden" | "logPresence" | "logActions";

/** Classes that extend this need injectFromBase, otherwise they get no dependencies. */
@injectable()
export abstract class VoiceSettingToggleButton extends ButtonHandler {
  protected abstract readonly setting: VoiceSettingToggle;

  constructor(
    @inject(DiTypes.settings.SettingsPanel)
    private panel: Panel<SettingsPanelData>,
    @inject(GetVoiceChannelSettingsUseCase)
    private getSettings: GetVoiceChannelSettingsUseCase,
    @inject(UpdateVoiceChannelSettingsUseCase)
    private updateSettings: UpdateVoiceChannelSettingsUseCase,
  ) {
    super();
  }

  protected static buildToggle(
    t: LocaleTranslator,
    name: string,
    stateId: string | undefined,
    enabled: boolean,
    canToggle: boolean,
  ): ButtonBuilder {
    return new ButtonBuilder()
      .setCustomId(CustomId.encode(name, stateId).encoded)
      .setLabel(
        t.get(
          enabled ? "messages.settings.disable" : "messages.settings.enable",
        ),
      )
      .setStyle(enabled ? ButtonStyle.Danger : ButtonStyle.Success)
      .setDisabled(!canToggle);
  }

  getUseState(): boolean {
    return true;
  }

  getPermissions(): AppBitFieldResolvable {
    return AppPermissionBitField.Flags.ConfigureVoiceChannels;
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
      changes: { [this.setting]: !settings.value[this.setting] },
    });
    if (updated.isErr()) return errRes(updated.error);
    return this.panel.update(i, stateId);
  }
}
