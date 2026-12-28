import type { ButtonBuilder } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceSettingToggleButton } from "@/modules/settings/presenter/discord/components/voiceChannels/VoiceSettingToggleButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class ToggleVoiceActionLogButton extends VoiceSettingToggleButton {
  static readonly NAME = "toggleVoiceActionLog";
  readonly name = ToggleVoiceActionLogButton.NAME;
  protected readonly setting = "logActions";

  static build(
    t: LocaleTranslator,
    stateId?: string,
    enabled = false,
    canToggle = true,
  ): ButtonBuilder {
    return VoiceSettingToggleButton.buildToggle(
      t,
      ToggleVoiceActionLogButton.NAME,
      stateId,
      enabled,
      canToggle,
    );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleVoiceActionLogButton.build(t, stateId);
  }
}
