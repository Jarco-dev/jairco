import {
  ActionRowBuilder,
  type MessageActionRowComponentBuilder,
} from "discord.js";
import { RequestVoiceSelect } from "@/modules/voiceChannels/presenter/discord/components/request/RequestVoiceSelect.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";
export class VoiceRequestPanelMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly channels: { id: string; name: string }[],
  ) {}

  build(): MessageResponse {
    const { t } = this;
    return new PanelMessage({
      title: t.get("messages.voice.request.title"),
      body: t.get("messages.voice.request.description"),
      rows: [
        new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
          RequestVoiceSelect.build(t, this.channels),
        ),
      ],
    }).build();
  }
}
