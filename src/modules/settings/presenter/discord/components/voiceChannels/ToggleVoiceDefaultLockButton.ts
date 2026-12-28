import type { ButtonBuilder } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceSettingToggleButton } from "@/modules/settings/presenter/discord/components/voiceChannels/VoiceSettingToggleButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class ToggleVoiceDefaultLockButton extends VoiceSettingToggleButton {
  static readonly NAME = "toggleVoiceDefaultLock";
  readonly name = ToggleVoiceDefaultLockButton.NAME;
  protected readonly setting = "locked";

  static build(
    t: LocaleTranslator,
    stateId?: string,
    enabled = false,
    canToggle = true,
  ): ButtonBuilder {
    return VoiceSettingToggleButton.buildToggle(
      t,
      ToggleVoiceDefaultLockButton.NAME,
      stateId,
      enabled,
      canToggle,
    );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleVoiceDefaultLockButton.build(t, stateId);
  }
}
