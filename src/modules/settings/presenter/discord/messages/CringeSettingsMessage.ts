import type { CringeSettings } from "@/modules/cringe/domain/entities/CringeSettings.ts";
import { ToggleCringeButton } from "@/modules/settings/presenter/discord/components/cringe/ToggleCringeButton.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class CringeSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: CringeSettings,
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { settings } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `😬 ${t.get("messages.cringeSettings.title")}`,
      description: t.get("messages.cringeSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: true,
        button: ToggleCringeButton.build(t, stateId, settings.enabled),
      },
    }).build();
  }
}
