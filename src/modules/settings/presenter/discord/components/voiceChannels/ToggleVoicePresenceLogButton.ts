import type { ButtonBuilder } from "discord.js";
import { injectable, injectFromBase } from "inversify";
import { VoiceSettingToggleButton } from "@/modules/settings/presenter/discord/components/voiceChannels/VoiceSettingToggleButton.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
@injectable()
@injectFromBase({ extendConstructorArguments: true })
export class ToggleVoicePresenceLogButton extends VoiceSettingToggleButton {
  static readonly NAME = "toggleVoicePresenceLog";
  readonly name = ToggleVoicePresenceLogButton.NAME;
  protected readonly setting = "logPresence";

  static build(
    t: LocaleTranslator,
    stateId?: string,
    enabled = false,
    canToggle = true,
  ): ButtonBuilder {
    return VoiceSettingToggleButton.buildToggle(
      t,
      ToggleVoicePresenceLogButton.NAME,
      stateId,
      enabled,
      canToggle,
    );
  }

  getBuilder(t: LocaleTranslator, stateId?: string): ButtonBuilder {
    return ToggleVoicePresenceLogButton.build(t, stateId);
  }
}
