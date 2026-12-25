import type { ButtonBuilder } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceSettingToggleButton } from "@/modules/settings/presenter/discord/components/voiceChannels/VoiceSettingToggleButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class ToggleVoiceDefaultHideButton extends VoiceSettingToggleButton {
  static readonly NAME = "toggleVoiceDefaultHide";
  readonly name = ToggleVoiceDefaultHideButton.NAME;
  protected readonly setting = "hidden";

  static build(
    t: LocaleTranslator,
    stateId?: string,
    enabled = false,
    canToggle = true,
  ): ButtonBuilder {
    return VoiceSettingToggleButton.buildToggle(
      t,
      ToggleVoiceDefaultHideButton.NAME,
      stateId,
      enabled,
      canToggle,
    );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleVoiceDefaultHideButton.build(t, stateId);
  }
}
