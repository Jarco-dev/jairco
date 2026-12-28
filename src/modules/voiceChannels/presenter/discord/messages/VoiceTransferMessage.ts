import {
  ActionRowBuilder,
  type MessageActionRowComponentBuilder,
} from "discord.js";
import { TransferVoiceSelect } from "@/modules/voiceChannels/presenter/discord/components/people/TransferVoiceSelect.ts";
import type { VoiceUserOption } from "@/modules/voiceChannels/presenter/discord/lib/buildVoiceUserSelect.ts";
import type { LocaleTranslator } from "@/shared/application/interfaces/Translator.ts";
import type { BaseMessage } from "@/shared/presenter/discord/interfaces/messages/BaseMessage.ts";
import type { MessageResponse } from "@/shared/presenter/discord/interfaces/messages/MessageResponse.ts";
import { PanelMessage } from "@/shared/presenter/discord/messages/shared/PanelMessage.ts";
export class VoiceTransferMessage implements BaseMessage {
  constructor(
    private readonly t: LocaleTranslator,
    private readonly channelId: string,
    private readonly present: VoiceUserOption[],
  ) {}

  build(): MessageResponse {
    const { t } = this;
    return new PanelMessage({
      title: t.get("messages.voice.transferTitle"),
      body: t.get("messages.voice.transferDescription"),
      rows: [
        new ActionRowBuilder<MessageActionRowComponentBuilder>().addComponents(
          TransferVoiceSelect.build(t, this.channelId, this.present),
        ),
      ],
    }).build();
  }
}
