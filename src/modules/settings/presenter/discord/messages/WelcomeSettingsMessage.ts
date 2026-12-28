import { EditWelcomeMessageButton } from "@/modules/settings/presenter/discord/components/welcome/EditWelcomeMessageButton.ts";
import { PreviewWelcomeMessageButton } from "@/modules/settings/presenter/discord/components/welcome/PreviewWelcomeMessageButton.ts";
import { ToggleWelcomeButton } from "@/modules/settings/presenter/discord/components/welcome/ToggleWelcomeButton.ts";
import { WelcomeChannelSelect } from "@/modules/settings/presenter/discord/components/welcome/WelcomeChannelSelect.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { WelcomeSettings } from "@/modules/welcome/domain/entities/WelcomeSettings.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class WelcomeSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: WelcomeSettings,
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { settings } = this;
    const message =
      settings.message ?? t.get("messages.welcomeSettings.noMessage");
    return new SettingsPageMessage(t, stateId, {
      title: `👋 ${t.get("messages.welcomeSettings.title")}`,
      description: t.get("messages.welcomeSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: settings.isComplete,
        button: ToggleWelcomeButton.build(
          t,
          stateId,
          settings.enabled,
          settings.enabled || settings.isComplete,
        ),
      },
      texts: [
        `**${t.get("messages.welcomeSettings.message")}**\n${message}`,
        `**${t.get("messages.settings.channel")}**`,
      ],
      rows: [
        [WelcomeChannelSelect.build(t, stateId, settings.channelId)],
        [
          EditWelcomeMessageButton.build(t, stateId),
          PreviewWelcomeMessageButton.build(t, stateId).setDisabled(
            !settings.message,
          ),
        ],
      ],
    }).build();
  }
}
