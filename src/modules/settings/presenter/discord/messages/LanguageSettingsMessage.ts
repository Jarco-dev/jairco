import type { GuildSettings } from "@/modules/guilds/domain/entities/GuildSettings.ts";
import { LanguageSelect } from "@/modules/settings/presenter/discord/components/language/LanguageSelect.ts";
import { SettingsPageMessage } from "@/modules/settings/presenter/discord/messages/SettingsPageMessage.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";

export class LanguageSettingsMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly stateId: string,
    private readonly settings: GuildSettings,
  ) {}

  build(): MessageResponse {
    const { t, stateId, settings } = this;
    return new SettingsPageMessage(t, stateId, {
      title: `🌐 ${t.get("messages.languageSettings.title")}`,
      description: t.get("messages.languageSettings.description"),
      rows: [[LanguageSelect.build(t, stateId, settings.locale)]],
    }).build();
  }
}
