import { ToggleWordSnakeButton } from "@/modules/settings/presenter/discord/components/wordSnake/ToggleWordSnakeButton.ts";
import { WordSnakeChannelSelect } from "@/modules/settings/presenter/discord/components/wordSnake/WordSnakeChannelSelect.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { WordSnakeSettings } from "@/modules/wordSnake/domain/entities/WordSnakeSettings.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class WordSnakeSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: WordSnakeSettings,
  ) {}

  build(): MessageResponse {
    const { t, stateId } = this;
    const { settings } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `🐍 ${t.get("messages.wordSnakeSettings.title")}`,
      description: t.get("messages.wordSnakeSettings.description"),
      status: {
        enabled: settings.enabled,
        canEnable: settings.isComplete,
        button: ToggleWordSnakeButton.build(
          t,
          stateId,
          settings.enabled,
          settings.enabled || settings.isComplete,
        ),
      },
      texts: [`**${t.get("messages.settings.channel")}**`],
      rows: [[WordSnakeChannelSelect.build(t, stateId, settings.channelId)]],
    }).build();
  }
}
